import { UniElement, html, css, define, nextIndex, uniqueId } from "./base.js";

/**
 * <uni-accordion>: sections that open and close. Each child with data-heading
 * becomes one section:
 *
 *   <uni-accordion>
 *     <div data-heading="Entry requirements" data-open>…</div>
 *     <div data-heading="How to apply">…</div>
 *   </uni-accordion>
 *
 * Attributes: multiple (allow several open sections), heading-level (2 to 6)
 * Event:      accordion-toggle { index, label, open }
 * Keyboard:   Enter/Space toggles; Up/Down arrows, Home and End move
 */
export class UniAccordion extends UniElement {
  static observedAttributes = ["multiple", "heading-level"];

  static template = html(`<div class="sections"></div>`);

  static styles = css(`
    .section { border-bottom: 1px solid var(--uni-color-border, #d5dcdc); }
    .heading { font-size: inherit; }
    button {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--uni-space-4, 1rem);
      width: 100%;
      min-height: 3.25rem;
      padding: 0.75rem 0.25rem;
      border: 0;
      background: none;
      font-weight: 700;
      text-align: left;
    }
    button:hover { color: var(--uni-color-primary, #0f6b63); }
    svg {
      flex: none;
      width: 1rem;
      height: 1rem;
      fill: none;
      stroke: currentColor;
      stroke-width: 2.5;
      transition: transform 160ms ease;
    }
    [aria-expanded="true"] svg { transform: rotate(90deg); }
    .panel { padding: 0 0.25rem var(--uni-space-4, 1rem); }
  `);

  constructor() {
    super();
    const sections = this.$(".sections");
    sections.addEventListener("click", (event) => {
      const index = this.buttons.indexOf(event.target.closest("button"));
      if (index !== -1) this.toggle(index);
    });
    sections.addEventListener("keydown", (event) => this.onKeydown(event));
    this.childObserver = new MutationObserver(() => this.build());
  }

  get buttons() {
    return [...this.shadowRoot.querySelectorAll("button")];
  }

  connectedCallback() {
    super.connectedCallback();
    this.childObserver.observe(this, { childList: true });
  }

  disconnectedCallback() {
    this.childObserver.disconnect();
  }

  update() {
    this.build();
  }

  build() {
    const items = [...this.children].filter((child) => child.dataset.heading);
    const requested = Number(this.getAttribute("heading-level"));
    const level = requested >= 2 && requested <= 6 ? requested : 3;
    this.$(".sections").replaceChildren(...items.map((item) => this.createSection(item, level)));
  }

  createSection(item, level) {
    const id = uniqueId("section");
    const open = item.hasAttribute("data-open");
    item.slot = id;

    const section = html(`
      <div class="section">
        <div class="heading" role="heading" aria-level="${level}">
          <button type="button" id="${id}" aria-expanded="${open}" aria-controls="${id}-panel">
            <span class="label"></span>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>
          </button>
        </div>
        <div class="panel" id="${id}-panel" role="region" aria-labelledby="${id}">
          <slot name="${id}"></slot>
        </div>
      </div>
    `).content.firstElementChild;
    // textContent, not markup, so a heading can never inject HTML.
    section.querySelector(".label").textContent = item.dataset.heading;
    section.querySelector(".panel").hidden = !open;
    return section;
  }

  /** Opens or closes one section. */
  toggle(index, force) {
    const button = this.buttons[index];
    if (!button) return;
    const wasOpen = button.getAttribute("aria-expanded") === "true";
    const open = force ?? !wasOpen;
    if (open === wasOpen) return;
    if (open && !this.hasAttribute("multiple")) {
      this.buttons.forEach((other, i) => i !== index && this.toggle(i, false));
    }
    button.setAttribute("aria-expanded", String(open));
    this.$(`#${button.id}-panel`).hidden = !open;
    // Remember the state on the child, so a rebuild keeps it.
    this.querySelector(`:scope > [slot="${button.id}"]`)?.toggleAttribute("data-open", open);
    this.emit("accordion-toggle", { index, label: button.textContent.trim(), open });
  }

  onKeydown(event) {
    const { buttons } = this;
    const current = buttons.indexOf(event.target.closest("button"));
    const index = nextIndex(event.key, current, buttons.length, {
      previous: "ArrowUp",
      next: "ArrowDown",
    });
    if (current === -1 || index === -1) return;
    event.preventDefault();
    buttons[index].focus();
  }
}

define("uni-accordion", UniAccordion);
