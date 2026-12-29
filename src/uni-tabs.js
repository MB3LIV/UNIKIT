import { UniElement, html, css, define, nextIndex, uniqueId } from "./base.js";

/**
 * <uni-tabs>: tabbed panels. Each child with data-tab becomes one panel:
 *
 *   <uni-tabs label="Course details">
 *     <div data-tab="Overview">…</div>
 *     <div data-tab="Schedule">…</div>
 *   </uni-tabs>
 *
 * Attributes: label, selected (index, starting at 0)
 * Event:      tab-change { index, label }
 * Keyboard:   Left/Right arrows, Home, End; Tab moves into the panel
 */
export class UniTabs extends UniElement {
  static observedAttributes = ["label", "selected"];

  static template = html(`
    <div class="tablist" role="tablist" part="tablist"></div>
    <div class="panels"></div>
  `);

  static styles = css(`
    .tablist { display: flex; overflow-x: auto; border-bottom: 1px solid var(--uni-color-border, #d5dcdc); }
    [role="tab"] {
      flex: none;
      min-height: 2.75rem;
      padding: 0.5rem 0.25rem;
      margin-right: var(--uni-space-6, 1.5rem);
      border: 0;
      border-bottom: 3px solid transparent;
      background: none;
      color: var(--uni-color-muted, #5a6675);
      font-size: 0.9375rem;
    }
    [role="tab"]:hover { color: var(--uni-color-primary, #0f6b63); }
    [role="tab"][aria-selected="true"] {
      border-bottom-color: var(--uni-color-primary, #0f6b63);
      color: var(--uni-color-primary, #0f6b63);
      font-weight: 700;
    }
    [role="tab"]:focus-visible { outline-offset: -3px; }
    [role="tabpanel"] { padding-block: var(--uni-space-4, 1rem); }
  `);

  #index = -1;

  constructor() {
    super();
    const tablist = this.$(".tablist");
    tablist.addEventListener("click", (event) => {
      const index = this.tabs.indexOf(event.target.closest("[role=tab]"));
      if (index !== -1) this.select(index);
    });
    tablist.addEventListener("keydown", (event) => this.onKeydown(event));
    this.childObserver = new MutationObserver(() => this.build());
  }

  get tabs() {
    return [...this.shadowRoot.querySelectorAll("[role=tab]")];
  }

  get selected() {
    return this.#index;
  }

  set selected(index) {
    this.setAttribute("selected", index);
  }

  connectedCallback() {
    this.build();
    this.childObserver.observe(this, { childList: true });
    super.connectedCallback();
  }

  disconnectedCallback() {
    this.childObserver.disconnect();
  }

  /** Creates one tab button and one panel for each child. */
  build() {
    const items = [...this.children].filter((child) => child.dataset.tab);
    const tabs = [];
    const panels = [];
    items.forEach((item) => {
      const id = uniqueId("tab");
      item.slot = id;

      const tab = document.createElement("button");
      tab.type = "button";
      tab.part = "tab";
      tab.id = id;
      tab.textContent = item.dataset.tab;
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-controls", `${id}-panel`);
      tabs.push(tab);

      const panel = document.createElement("div");
      panel.id = `${id}-panel`;
      panel.tabIndex = 0;
      panel.setAttribute("role", "tabpanel");
      panel.setAttribute("aria-labelledby", id);
      const slot = document.createElement("slot");
      slot.name = id;
      panel.append(slot);
      panels.push(panel);
    });
    this.$(".tablist").replaceChildren(...tabs);
    this.$(".panels").replaceChildren(...panels);
    this.show(Number(this.getAttribute("selected")) || 0);
  }

  update(changed) {
    this.$(".tablist").setAttribute("aria-label", this.getAttribute("label") ?? "Tabs");
    if (changed === "selected") this.show(Number(this.getAttribute("selected")) || 0);
  }

  /** Displays a panel without telling the page about it. */
  show(index) {
    const { tabs } = this;
    if (tabs.length === 0) return;
    this.#index = Math.min(Math.max(index, 0), tabs.length - 1);
    const panels = this.shadowRoot.querySelectorAll("[role=tabpanel]");
    tabs.forEach((tab, i) => {
      const active = i === this.#index;
      tab.setAttribute("aria-selected", String(active));
      // Roving tabindex: the whole tab list is a single Tab stop.
      tab.tabIndex = active ? 0 : -1;
      panels[i].hidden = !active;
    });
  }

  /** Changes tab on the user's behalf and announces it with an event. */
  select(index) {
    if (index === this.#index) return;
    this.show(index);
    this.setAttribute("selected", this.#index);
    this.emit("tab-change", { index: this.#index, label: this.tabs[this.#index].textContent });
  }

  onKeydown(event) {
    const index = nextIndex(event.key, this.#index, this.tabs.length, {
      previous: "ArrowLeft",
      next: "ArrowRight",
    });
    if (index === -1) return;
    event.preventDefault();
    this.select(index);
    this.tabs[index].focus();
  }
}

define("uni-tabs", UniTabs);
