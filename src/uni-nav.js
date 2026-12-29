import { UniElement, html, css, define, nextIndex } from "./base.js";

/**
 * <uni-nav>: navigation bar built from ordinary <a> children.
 *
 * Attributes: label, variant ("underline" | "bar"), collapsible, open
 * Slot:       default (the links; mark the current one with aria-current="page")
 * Event:      nav-select { label, href }, cancelable
 * Keyboard:   Tab, plus Left/Right arrows, Home and End between links
 */
export class UniNav extends UniElement {
  static observedAttributes = ["label"];

  static template = html(`
    <nav part="nav"><div class="inner" part="inner"><slot></slot></div></nav>
  `);

  static styles = css(`
    nav { background: var(--uni-color-surface, #fff); border-bottom: 1px solid var(--uni-color-border, #d5dcdc); }
    .inner {
      display: flex;
      flex-wrap: wrap;
      max-width: var(--uni-content-width, 70rem);
      margin-inline: auto;
      padding-inline: var(--uni-space-6, 1.5rem);
    }
    ::slotted(a) {
      display: inline-flex;
      align-items: center;
      min-height: 3.25rem;
      padding: 0.5rem 1.25rem;
      border-bottom: 3px solid transparent;
      color: var(--uni-color-muted, #5a6675);
      font: 600 0.875rem/1.4 var(--uni-font-family, sans-serif);
      text-decoration: none;
    }
    ::slotted(a:hover) { color: var(--uni-color-primary, #0f6b63); }
    ::slotted(a[aria-current]) {
      border-bottom-color: var(--uni-color-primary, #0f6b63);
      color: var(--uni-color-primary, #0f6b63);
    }
    ::slotted(a:focus-visible) { outline: 3px solid var(--uni-color-focus, #b35c00); outline-offset: -3px; }

    :host([variant="bar"]) nav { border: 0; background: var(--uni-color-primary, #0f6b63); }
    :host([variant="bar"]) ::slotted(a) { border: 0; color: var(--uni-color-on-primary, #fff); }
    :host([variant="bar"]) ::slotted(a:hover),
    :host([variant="bar"]) ::slotted(a[aria-current]) { background: var(--_strong); }
    :host([variant="bar"]) ::slotted(a:focus-visible) { outline-color: var(--uni-color-on-primary, #fff); }

    @media (max-width: 40rem) {
      .inner { padding-inline: 0; }
      :host([collapsible]) .inner { flex-direction: column; }
      :host([collapsible]:not([open])) { display: none; }
    }
  `);

  constructor() {
    super();
    this.addEventListener("keydown", (event) => this.onKeydown(event));
    this.addEventListener("click", (event) => this.onClick(event));
  }

  get links() {
    return [...this.querySelectorAll(":scope > a")];
  }

  update() {
    this.$("nav").setAttribute("aria-label", this.getAttribute("label") ?? "Main");
  }

  onKeydown(event) {
    const { links } = this;
    const current = links.indexOf(event.target.closest("a"));
    if (current === -1) return;
    const index = nextIndex(event.key, current, links.length, {
      previous: "ArrowLeft",
      next: "ArrowRight",
    });
    if (index === -1) return;
    event.preventDefault();
    links[index].focus();
  }

  onClick(event) {
    const link = event.target.closest("a");
    if (!link || !this.links.includes(link)) return;
    const href = link.getAttribute("href");
    const proceed = this.emit(
      "nav-select",
      { label: link.textContent.trim(), href },
      { cancelable: true }
    );
    if (!proceed) {
      event.preventDefault();
    } else if (href?.startsWith("#")) {
      // In-page links do not reload the page, so move the marker here.
      this.links.forEach((item) => item.removeAttribute("aria-current"));
      link.setAttribute("aria-current", "true");
    }
  }
}

define("uni-nav", UniNav);
