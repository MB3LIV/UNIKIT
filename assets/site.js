/** Behaviour for the documentation site. The components do not depend on it. */
import "../unikit.js";

/* ---------- Mobile menu ---------- */
const header = document.querySelector(".site-header");
const menuButton = header?.querySelector(".menu-button");

function setMenu(open) {
  header.querySelector(".site-nav").classList.toggle("is-open", open);
  menuButton.setAttribute("aria-expanded", String(open));
}

if (menuButton) {
  menuButton.addEventListener("click", () => {
    setMenu(menuButton.getAttribute("aria-expanded") !== "true");
  });
  header.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || menuButton.getAttribute("aria-expanded") !== "true") return;
    setMenu(false);
    menuButton.focus();
  });
}

/* ---------- Copy buttons ---------- */
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    // The Clipboard API needs HTTPS or localhost, and an embedded page may be
    // refused it. The older command still works during a click.
    const field = document.createElement("textarea");
    field.value = text;
    field.style.cssText = "position: fixed; opacity: 0";
    document.body.append(field);
    field.select();
    const copied = document.execCommand("copy");
    field.remove();
    if (!copied) throw new Error("Copying was refused");
  }
}

document.querySelectorAll(".code").forEach((block) => {
  const button = block.querySelector(".copy");
  const label = button.querySelector("span");
  let timer;
  button.addEventListener("click", async () => {
    try {
      await copyText(block.querySelector("code").textContent);
      button.focus();
      label.textContent = "Copied";
    } catch {
      // Select the code instead, so Ctrl+C still works.
      getSelection().selectAllChildren(block.querySelector("code"));
      label.textContent = "Press Ctrl+C";
    }
    clearTimeout(timer);
    timer = setTimeout(() => (label.textContent = "Copy"), 2500);
  });
});

/* ---------- Component search ---------- */
const search = document.querySelector("#component-search");

if (search) {
  const items = [...document.querySelectorAll(".component-grid > li")];
  const count = document.querySelector(".count");
  const empty = document.querySelector(".empty");

  const filter = () => {
    const words = search.value.toLowerCase().split(/\s+/).filter(Boolean);
    let visible = 0;
    items.forEach((item) => {
      // Only the name and description count, not the drawing above them.
      const text = [...item.querySelectorAll("h2, .component-card > p")].map((e) => e.textContent).join(" ").toLowerCase();
      item.hidden = !words.every((word) => text.includes(word));
      if (!item.hidden) visible += 1;
    });
    count.textContent = `${visible} ${visible === 1 ? "component" : "components"}`;
    empty.hidden = visible > 0;
  };

  search.addEventListener("input", filter);
  filter(); // The browser may restore a previous search after Back.
}

/* ---------- Live event logs on the reference pages ---------- */
document.querySelectorAll(".event-log").forEach((log) => {
  const example = document.getElementById(log.htmlFor.value);
  log.dataset.events.split(" ").forEach((name) => {
    example.addEventListener(name, (event) => {
      log.textContent = `${name} ${JSON.stringify(event.detail)}`;
    });
  });
});

/* Example cards have no real page to open, so stay on this one. */
document.querySelectorAll("[data-stay]").forEach((example) => {
  example.addEventListener("course-select", (event) => event.preventDefault());
  example.addEventListener("nav-select", (event) => event.preventDefault());
});
