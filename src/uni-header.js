import { UniElement, html, css, define } from "./base.js";

/**
 * <uni-header>: department masthead.
 *
 * Attributes: heading, institution, logo, home, menu-for
 * Slot:       actions (buttons or links shown on the right)
 * Event:      menu-toggle { open }
 */
export class UniHeader extends UniElement {
  static observedAttributes = ["heading", "institution", "logo", "home", "menu-for"];

  static template = html(`
    <header part="header">
      <div class="inner">
        <a class="brand" part="brand">
          <span class="logo" part="logo" aria-hidden="true"></span>
          <span class="names">
            <span class="institution" part="institution"></span>
            <span class="name" part="name"></span>
          </span>
        </a>
        <div class="actions">
          <slot name="actions"></slot>
          <button type="button" class="menu" aria-expanded="false">Menu</button>
        </div>
      </div>
    </header>
  `);

  static styles = css(`
    header { background: var(--uni-header-background, var(--uni-color-surface, #fff)); }
    .inner {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--uni-space-4, 1rem);
      max-width: var(--uni-content-width, 70rem);
      min-height: 7rem;
      margin-inline: auto;
      padding: var(--uni-space-4, 1rem) var(--uni-space-6, 1.5rem);
    }
    .brand {
      display: flex;
      align-items: center;
      gap: var(--uni-space-4, 1rem);
      color: var(--uni-header-text, var(--uni-color-text, #203040));
      text-decoration: none;
    }
    .logo {
      display: grid;
      flex: none;
      place-items: center;
      width: 3.125rem;
      height: 3.125rem;
      border-radius: var(--uni-radius, 0.75rem);
      background: var(--uni-color-primary, #0f6b63);
      color: var(--uni-color-on-primary, #fff);
      font-size: 1.625rem;
      font-weight: 700;
      line-height: 1;
    }
    .institution, .name { display: block; line-height: 1.3; }
    .institution {
      color: var(--uni-header-accent, var(--uni-color-primary, #0f6b63));
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }
    .name { font-size: 1.375rem; letter-spacing: -0.02em; }
    .actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--uni-space-3, 0.75rem); }
    ::slotted(*) {
      display: inline-flex;
      align-items: center;
      min-height: 2.875rem;
      padding: 0.5rem 1.125rem;
      border: 0;
      border-radius: calc(var(--uni-radius, 0.75rem) * 0.67);
      background: var(--uni-color-primary, #0f6b63);
      color: var(--uni-color-on-primary, #fff);
      font: 700 1rem/1.3 var(--uni-font-family, sans-serif);
      text-decoration: none;
      cursor: pointer;
    }
    ::slotted(:hover) { background: var(--_strong); }
    ::slotted(:focus-visible) {
      outline: 3px solid var(--uni-header-text, var(--uni-color-focus, #b35c00));
      outline-offset: 2px;
    }
    .brand:focus-visible, .menu:focus-visible {
      outline-color: var(--uni-header-text, var(--uni-color-focus, #b35c00));
    }
    .menu {
      display: none;
      min-height: 2.875rem;
      padding: 0.5rem 1rem;
      border: 1px solid currentColor;
      border-radius: calc(var(--uni-radius, 0.75rem) * 0.67);
      background: transparent;
      color: var(--uni-header-text, var(--uni-color-text, #203040));
      font-weight: 700;
    }
    @media (max-width: 40rem) {
      .inner { min-height: 0; padding-inline: var(--uni-space-4, 1rem); }
      .name { font-size: 1.125rem; }
      :host([menu-for]) .menu { display: inline-block; }
    }
  `);

  constructor() {
    super();
    this.$(".menu").addEventListener("click", () => this.toggleMenu());
    // The nav closes itself after a link is chosen, so keep the button in step.
    this.syncMenu = () => this.updateMenuButton();
  }

  connectedCallback() {
    super.connectedCallback();
    document.addEventListener("nav-select", this.syncMenu);
  }

  disconnectedCallback() {
    document.removeEventListener("nav-select", this.syncMenu);
  }

  /** The <uni-nav> this header controls, if menu-for names one. */
  get menu() {
    return document.getElementById(this.getAttribute("menu-for"));
  }

  update() {
    const heading = this.getAttribute("heading") ?? "";
    this.setText(".institution", this.getAttribute("institution"));
    this.setText(".name", heading);
    this.setText(".logo", this.getAttribute("logo") ?? heading.charAt(0));
    this.$(".brand").href = this.getAttribute("home") ?? "#";
  }

  toggleMenu() {
    const open = this.menu?.toggleAttribute("open") ?? false;
    this.updateMenuButton();
    this.emit("menu-toggle", { open });
  }

  updateMenuButton() {
    const open = this.menu?.hasAttribute("open") ?? false;
    this.$(".menu").setAttribute("aria-expanded", String(open));
  }
}

define("uni-header", UniHeader);
