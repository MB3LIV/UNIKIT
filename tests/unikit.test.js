import * as UniKit from "../unikit.js";
import { nextIndex } from "../src/base.js";
import { test, assert, mount, press, record, until, run } from "./harness.js";

const inside = (element, selector) => element.shadowRoot.querySelector(selector);
const allInside = (element, selector) => [...element.shadowRoot.querySelectorAll(selector)];

/* ---------- Shared foundation ---------- */
const names = ["uni-header", "uni-nav", "course-card", "uni-alert", "data-table", "uni-tabs", "uni-modal", "uni-accordion"];

test("all eight elements are registered with an open shadow root", () => {
  assert.equal(Object.keys(UniKit).length, 8);
  names.forEach((name) => {
    assert.ok(customElements.get(name), `${name} is not defined`);
    assert.ok(document.createElement(name).shadowRoot, `${name} has no shadow root`);
  });
});

test("nextIndex wraps at both ends and ignores other keys", () => {
  const keys = { previous: "ArrowLeft", next: "ArrowRight" };
  assert.equal(nextIndex("ArrowRight", 2, 3, keys), 0);
  assert.equal(nextIndex("ArrowLeft", 0, 3, keys), 2);
  assert.equal(nextIndex("Home", 2, 3, keys), 0);
  assert.equal(nextIndex("End", 0, 3, keys), 2);
  assert.equal(nextIndex("a", 1, 3, keys), -1);
  assert.equal(nextIndex("ArrowRight", 0, 0, keys), -1);
});

test("overriding a token on a container restyles the component", () => {
  const box = mount(`<div style="--uni-color-primary: rgb(138, 28, 75)"><course-card variant="button" title="Poetry"></course-card></div>`);
  const action = inside(box.firstElementChild, ".action");
  assert.equal(getComputedStyle(action).backgroundColor, "rgb(138, 28, 75)");
});

/* ---------- uni-header ---------- */
test("uni-header shows its heading and falls back to the first letter as logo", () => {
  const header = mount(`<uni-header heading="School of Computing"></uni-header>`);
  assert.equal(inside(header, ".name").textContent, "School of Computing");
  assert.equal(inside(header, ".logo").textContent, "S");
  assert.ok(inside(header, ".institution").hidden, "Empty institution should be hidden");
});

test("uni-header opens its nav and reports menu-toggle", () => {
  const stage = mount(`<div><uni-header heading="A" menu-for="test-nav"></uni-header><uni-nav id="test-nav" collapsible><a href="#x">X</a></uni-nav></div>`);
  const header = stage.querySelector("uni-header");
  const events = record(header, "menu-toggle");
  inside(header, ".menu").click();
  assert.ok(stage.querySelector("uni-nav").hasAttribute("open"));
  assert.equal(inside(header, ".menu").getAttribute("aria-expanded"), "true");
  assert.equal(events[0].detail.open, true);
});

/* ---------- uni-nav ---------- */
const NAV = `<uni-nav label="Test"><a href="#a" aria-current="page">A</a><a href="#b">B</a><a href="#c">C</a></uni-nav>`;

test("uni-nav arrow keys, Home and End move focus", () => {
  const nav = mount(NAV);
  const [a, b, c] = nav.children;
  a.focus();
  press(a, "ArrowRight");
  assert.equal(document.activeElement, b);
  press(b, "End");
  assert.equal(document.activeElement, c);
  press(c, "ArrowRight");
  assert.equal(document.activeElement, a, "Focus should wrap");
});

test("uni-nav can be cancelled through nav-select", () => {
  const nav = mount(NAV);
  let detail;
  nav.addEventListener("nav-select", (event) => {
    detail = event.detail;
    event.preventDefault();
  });
  nav.children[1].click();
  assert.same(detail, { label: "B", href: "#b" });
  assert.ok(nav.children[0].hasAttribute("aria-current"), "Current link should not change");
});

/* ---------- course-card ---------- */
test("course-card writes singular and plural credits", () => {
  const card = mount(`<course-card title="Seminar" credits="1"></course-card>`);
  assert.equal(inside(card, ".meta").textContent, "1 credit");
  card.setAttribute("credits", "3");
  assert.equal(inside(card, ".meta").textContent, "3 credits");
});

test("course-card moves the code beside the credits when a department is set", () => {
  const card = mount(`<course-card department="Humanities" code="ENG 307" title="Poetry" credits="3"></course-card>`);
  assert.equal(inside(card, ".eyebrow").textContent, "Humanities");
  assert.equal(inside(card, ".meta").textContent, "ENG 307 · 3 credits");
});

test("course-card is a link with href and a button without it", () => {
  const card = mount(`<course-card title="Poetry" href="#poetry"></course-card>`);
  const action = inside(card, ".action");
  assert.equal(action.getAttribute("href"), "#poetry");
  card.removeAttribute("href");
  assert.equal(action.getAttribute("role"), "button");
  const events = record(card, "course-select");
  press(action, " ");
  press(action, "Enter");
  assert.equal(events.length, 2);
});

test("course-card treats markup in attributes as text", () => {
  const card = mount(`<course-card title="&lt;img src=x&gt;"></course-card>`);
  assert.equal(inside(card, "h3").textContent, "<img src=x>");
  assert.equal(inside(card, "h3").children.length, 0);
});

test("course-select crosses the shadow boundary with full details", () => {
  const card = mount(`<course-card code="SEN 313" title="Internet Programming" credits="3"></course-card>`);
  const events = record(document, "course-select");
  inside(card, ".action").click();
  assert.same(events[0].detail, { code: "SEN 313", title: "Internet Programming", credits: 3, href: null });
});

/* ---------- uni-alert ---------- */
test("uni-alert uses the right role and spoken label for each type", () => {
  const alert = mount(`<uni-alert type="error" heading="Not saved">Try again.</uni-alert>`);
  assert.equal(inside(alert, ".alert").getAttribute("role"), "alert");
  alert.setAttribute("type", "success");
  assert.equal(inside(alert, ".alert").getAttribute("role"), "status");
  assert.equal(inside(alert, ".type").textContent, "Success: ");
});

test("uni-alert falls back to info for an unknown type", () => {
  const alert = mount(`<uni-alert type="constructor">Hello</uni-alert>`);
  assert.equal(inside(alert, ".type").textContent, "Information: ");
});

test("uni-alert dismisses, unless a listener prevents it", () => {
  const alert = mount(`<uni-alert dismissible>Hello</uni-alert>`);
  alert.addEventListener("alert-dismiss", (event) => event.preventDefault(), { once: true });
  inside(alert, "button").click();
  assert.ok(alert.isConnected, "Prevented dismiss should keep the alert");
  inside(alert, "button").click();
  assert.ok(!alert.isConnected);
});

/* ---------- data-table ---------- */
const firstColumn = (table) => allInside(table, "tbody th").map((cell) => cell.textContent);

test("data-table reads a plain table child", () => {
  const table = mount(`<data-table><table><tr><th>Code</th></tr><tr><td>SEN 313</td></tr></table></data-table>`);
  assert.same(table.data, { columns: ["Code"], rows: [["SEN 313"]] });
  assert.ok(!inside(table, "thead button"), "Not sortable by default");
});

test("data-table sorts numbers by value, then reverses", () => {
  const table = mount(`<data-table sortable></data-table>`);
  table.data = { columns: ["Units"], rows: [[10], [9], [2]] };
  const events = record(table, "table-sort");
  inside(table, "thead button").click();
  assert.same(firstColumn(table), ["2", "9", "10"]);
  assert.equal(inside(table, "thead th").getAttribute("aria-sort"), "ascending");
  inside(table, "thead button").click();
  assert.same(firstColumn(table), ["10", "9", "2"]);
  assert.same(events[1].detail, { column: "Units", index: 0, direction: "descending" });
});

test("data-table keeps empty cells last in both directions", () => {
  const table = mount(`<data-table sortable></data-table>`);
  table.data = { columns: ["Units"], rows: [[""], [3], [1]] };
  table.sortBy(0);
  assert.same(firstColumn(table), ["1", "3", ""]);
  table.sortBy(0);
  assert.same(firstColumn(table), ["3", "1", ""]);
});

test("data-table keeps focus on the heading and announces the sort", () => {
  const table = mount(`<data-table sortable></data-table>`);
  table.data = { columns: ["Units"], rows: [[2], [1]] };
  const button = inside(table, "thead button");
  button.focus();
  button.click();
  assert.equal(table.shadowRoot.activeElement, button);
  assert.equal(inside(table, "[role=status]").textContent, "Sorted by Units, ascending");
});

test("data-table loads JSON from src", async () => {
  const table = mount(`<data-table src="../data/arts.json"></data-table>`);
  await until(() => firstColumn(table).length > 0, "No rows were loaded");
  assert.ok(firstColumn(table).includes("ENG 307"));
});

test("data-table shows a message when src is missing", async () => {
  const table = mount(`<data-table src="no-such-file.json"></data-table>`);
  const events = record(table, "table-error");
  await until(() => events.length > 0, "No error event");
  await new Promise((resolve) => setTimeout(resolve, 100));
  assert.equal(events.length, 1, "The file should be requested once");
  assert.ok(inside(table, ".message").textContent.includes("could not be loaded"));
});

/* ---------- uni-tabs ---------- */
const TABS = `<uni-tabs label="Test"><div data-tab="One">1</div><div data-tab="Two">2</div><div data-tab="Three">3</div></uni-tabs>`;

test("uni-tabs links each tab to its panel", () => {
  const tabs = mount(TABS);
  const panels = allInside(tabs, "[role=tabpanel]");
  tabs.tabs.forEach((tab, i) => {
    assert.equal(tab.getAttribute("aria-controls"), panels[i].id);
    assert.equal(panels[i].getAttribute("aria-labelledby"), tab.id);
  });
  assert.same(panels.map((panel) => panel.hidden), [false, true, true]);
});

test("uni-tabs arrow keys change tab, move focus and send tab-change", () => {
  const tabs = mount(TABS);
  const events = record(tabs, "tab-change");
  tabs.tabs[0].focus();
  press(tabs.tabs[0], "ArrowRight");
  assert.equal(tabs.shadowRoot.activeElement, tabs.tabs[1]);
  assert.same(events[0].detail, { index: 1, label: "Two" });
  press(tabs.tabs[1], "End");
  press(tabs.tabs[2], "ArrowRight");
  assert.equal(tabs.selected, 0, "Selection should wrap");
  assert.same(tabs.tabs.map((tab) => tab.tabIndex), [0, -1, -1]);
});

test("uni-tabs limits a selected value that is out of range", () => {
  const tabs = mount(TABS.replace("<uni-tabs", `<uni-tabs selected="99"`));
  assert.equal(tabs.selected, 2);
});

test("uni-tabs notices a tab added later", async () => {
  const tabs = mount(TABS);
  tabs.insertAdjacentHTML("beforeend", `<div data-tab="Four">4</div>`);
  await until(() => tabs.tabs.length === 4, "The new tab did not appear");
});

/* ---------- uni-modal ---------- */
const MODAL = `<div><button data-modal-open="test-modal">Open</button><uni-modal id="test-modal" heading="Test"><p>Hi</p><button slot="actions" data-modal-close>OK</button></uni-modal></div>`;

test("uni-modal opens from data-modal-open and returns focus on close", async () => {
  const stage = mount(MODAL);
  const [button, modal] = stage.children;
  const events = record(modal, "modal-close");
  button.focus();
  button.click();
  assert.ok(modal.open);
  assert.ok(document.activeElement !== button, "Focus should move into the dialog");
  modal.querySelector("[data-modal-close]").click();
  await until(() => events.length === 1, "No modal-close event");
  assert.ok(!modal.open);
  assert.equal(document.activeElement, button);
  assert.equal(events[0].detail.reason, "action");
});

test("uni-modal follows its open attribute", async () => {
  const modal = mount(MODAL).querySelector("uni-modal");
  const events = record(modal, "modal-close");
  modal.setAttribute("open", "");
  assert.ok(inside(modal, "dialog").matches(":modal"));
  modal.removeAttribute("open");
  await until(() => events.length === 1, "No modal-close event");
  assert.ok(!modal.open);
});

/* ---------- uni-accordion ---------- */
const ACCORDION = `<uni-accordion><div data-heading="A" data-open>1</div><div data-heading="B">2</div></uni-accordion>`;
const expanded = (accordion) => accordion.buttons.map((button) => button.getAttribute("aria-expanded"));

test("uni-accordion keeps one section open and reports each change", () => {
  const accordion = mount(ACCORDION);
  const events = record(accordion, "accordion-toggle");
  accordion.buttons[1].click();
  assert.same(expanded(accordion), ["false", "true"]);
  assert.same(events.map((event) => event.detail), [
    { index: 0, label: "A", open: false },
    { index: 1, label: "B", open: true },
  ]);
});

test("uni-accordion allows several open sections with multiple", () => {
  const accordion = mount(ACCORDION.replace("<uni-accordion", "<uni-accordion multiple"));
  accordion.buttons[1].click();
  assert.same(expanded(accordion), ["true", "true"]);
});

test("uni-accordion arrow keys move between headings", () => {
  const accordion = mount(ACCORDION);
  accordion.buttons[0].focus();
  press(accordion.buttons[0], "ArrowDown");
  assert.equal(accordion.shadowRoot.activeElement, accordion.buttons[1]);
  press(accordion.buttons[1], "Home");
  assert.equal(accordion.shadowRoot.activeElement, accordion.buttons[0]);
});

run();
