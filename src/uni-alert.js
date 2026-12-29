import { UniElement, html, css, define } from "./base.js";

/** Each type has its own icon and spoken name, so meaning never relies on colour. */
const TYPES = {
  info: { name: "Information", icon: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>' },
  success: { name: "Success", icon: '<path d="m5 13 4 4L19 7"/>' },
  warning: { name: "Warning", icon: '<path d="M12 4 2.8 20h18.4L12 4ZM12 10v4M12 17h.01"/>' },
  error: { name: "Error", icon: '<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6M15 9l-6 6"/>' },
};

/**
 * <uni-alert>: contextual message.
 *
 * Attributes: type ("info" | "success" | "warning" | "error"), heading, dismissible,
 *             variant ("soft" | "bar")
 * Slot:       default (message)
 * Event:      alert-dismiss { type }, cancelable
 */
export class UniAlert extends UniElement {
  static observedAttributes = ["type", "heading", "dismissible"];

  static template = html(`
    <div class="alert" part="alert">
      <svg viewBox="0 0 24 24" aria-hidden="true"></svg>
      <div class="body">
        <span class="visually-hidden type"></span>
        <strong part="heading"></strong>
        <div class="message"><slot></slot></div>
      </div>
      <button type="button" aria-label="Dismiss message"><span aria-hidden="true">×</span></button>
    </div>
  `);

  static styles = css(`
    :host { --_text: #7a4100; --_background: #f8ead2; --_border: #dfae66; }
    :host([type="info"]), :host(:not([type])) {
      --_text: var(--_strong);
      --_background: var(--_soft);
      --_border: color-mix(in srgb, var(--uni-color-primary, #0f6b63) 45%, white);
    }
    :host([type="success"]) { --_text: #1d5c38; --_background: #e5f2e8; --_border: #7fb894; }
    :host([type="error"]) { --_text: #9b1c1c; --_background: #fbeaea; --_border: #dd9a9a; }
    .alert {
      display: flex;
      align-items: flex-start;
      gap: var(--uni-space-3, 0.75rem);
      padding: var(--uni-space-4, 1rem) 1.25rem;
      border: 1px solid var(--_border);
      border-radius: calc(var(--uni-radius, 0.75rem) * 0.67);
      background: var(--_background);
      color: var(--_text);
      font-size: 0.9375rem;
    }
    svg {
      flex: none;
      width: 1.25rem;
      height: 1.25rem;
      margin-top: 0.125rem;
      fill: none;
      stroke: currentColor;
      stroke-width: 2;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
    .body { flex: 1; min-width: 0; overflow-wrap: break-word; }
    strong { display: block; }
    button {
      flex: none;
      width: 2rem;
      height: 2rem;
      margin: -0.25rem -0.5rem -0.25rem 0;
      border: 0;
      border-radius: 0.375rem;
      background: transparent;
      font-size: 1.5rem;
      line-height: 1;
    }
    button:hover { background: rgb(0 0 0 / 8%); }

    :host([variant="bar"]) .alert {
      padding: 1rem 1.125rem;
      border: 0;
      border-left: 4px solid var(--_text);
      border-radius: 0;
      background: var(--uni-color-surface, #fff);
      box-shadow: var(--uni-shadow, 0 0.5rem 1.5rem rgb(32 48 64 / 10%));
    }
    :host([variant="bar"][type="info"]) .alert { border-color: var(--uni-color-primary, #0f6b63); }
    :host([variant="bar"][type="info"]) :is(strong, svg) { color: var(--uni-color-primary, #0f6b63); }
    :host([variant="bar"]) .message { color: var(--uni-color-muted, #5a6675); font-size: 0.8125rem; }
    :host([variant="bar"]) .alert { align-items: center; }
  `);

  constructor() {
    super();
    this.$("button").addEventListener("click", () => this.dismiss());
  }

  update() {
    const type = Object.hasOwn(TYPES, this.getAttribute("type")) ? this.getAttribute("type") : "info";
    // Errors interrupt a screen reader; other messages wait politely.
    this.$(".alert").setAttribute("role", type === "error" ? "alert" : "status");
    this.$("svg").innerHTML = TYPES[type].icon;
    this.$(".type").textContent = `${TYPES[type].name}: `;
    this.setText("strong", this.getAttribute("heading"));
    this.$("button").hidden = !this.hasAttribute("dismissible");
  }

  dismiss() {
    const type = this.getAttribute("type") ?? "info";
    if (this.emit("alert-dismiss", { type }, { cancelable: true })) this.remove();
  }
}

define("uni-alert", UniAlert);
