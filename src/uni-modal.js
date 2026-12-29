import { UniElement, html, css, define } from "./base.js";

/**
 * <uni-modal>: focused dialog.
 *
 * It wraps the native <dialog>. showModal() makes the page behind inert,
 * keeps focus inside and closes on Escape, so none of that is rebuilt here.
 *
 * Open it from HTML alone with <button data-modal-open="modal-id">, and close
 * it from inside with <button data-modal-close>.
 *
 * Attributes: heading, open
 * Slots:      default (content), actions (buttons)
 * Methods:    show(), close(reason)
 * Events:     modal-open, modal-close { reason }
 * Keyboard:   Escape closes and returns focus to the control that opened it
 */
export class UniModal extends UniElement {
  static observedAttributes = ["heading", "open"];

  static template = html(`
    <dialog aria-labelledby="heading" part="dialog">
      <div class="header">
        <h2 id="heading"></h2>
        <button type="button" class="close" aria-label="Close"><span aria-hidden="true">×</span></button>
      </div>
      <div class="content"><slot></slot></div>
      <div class="actions"><slot name="actions"></slot></div>
    </dialog>
  `);

  static styles = css(`
    :host { display: contents; }
    dialog {
      width: min(40rem, calc(100% - 2rem));
      max-height: calc(100dvh - 2rem);
      padding: var(--uni-space-6, 1.5rem);
      border: 0;
      border-radius: var(--uni-radius, 0.75rem);
      background: var(--uni-color-surface, #fff);
      color: var(--uni-color-text, #203040);
      box-shadow: 0 1.5rem 4rem rgb(16 32 40 / 35%);
      overflow: auto;
    }
    dialog::backdrop { background: rgb(16 32 40 / 60%); }
    .header { display: flex; align-items: flex-start; justify-content: space-between; gap: var(--uni-space-4, 1rem); }
    h2 { margin: 0 0 var(--uni-space-3, 0.75rem); font-size: 1.5rem; font-weight: 500; letter-spacing: -0.02em; line-height: 1.3; }
    .close { flex: none; width: 2.5rem; height: 2.5rem; margin: -0.375rem -0.375rem 0 0; border: 0; border-radius: 0.5rem; background: none; font-size: 1.75rem; line-height: 1; }
    .close:hover { background: var(--_soft); }
    .actions { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: var(--uni-space-3, 0.75rem); }
    ::slotted([slot="actions"]) {
      min-height: 2.75rem;
      margin-top: var(--uni-space-4, 1rem);
      padding: 0.5rem 1.25rem;
      border: 1px solid var(--uni-color-primary, #0f6b63);
      border-radius: calc(var(--uni-radius, 0.75rem) * 0.67);
      background: var(--uni-color-primary, #0f6b63);
      color: var(--uni-color-on-primary, #fff);
      font: 700 0.9375rem/1.4 var(--uni-font-family, sans-serif);
      cursor: pointer;
    }
    ::slotted([slot="actions"]:hover) { background: var(--_strong); }
  `);

  #opener = null;
  #reason = "escape";

  constructor() {
    super();
    const dialog = this.$("dialog");
    this.$(".close").addEventListener("click", () => this.close("button"));
    this.addEventListener("click", (event) => {
      if (event.target.closest("[data-modal-close]")) this.close("action");
    });
    dialog.addEventListener("click", (event) => this.onBackdropClick(event));
    // The native close event covers every way out, Escape included.
    dialog.addEventListener("close", () => this.onClosed());
  }

  get open() {
    return this.$("dialog").open;
  }

  set open(value) {
    this.toggleAttribute("open", Boolean(value));
  }

  update(changed) {
    this.$("h2").textContent = this.getAttribute("heading") ?? "Dialog";
    if (changed && changed !== "open") return;
    if (this.hasAttribute("open")) this.show();
    else this.close("attribute");
  }

  show() {
    const dialog = this.$("dialog");
    if (dialog.open || !this.isConnected) return;
    this.#opener = findFocused();
    this.#reason = "escape";
    dialog.showModal();
    this.setAttribute("open", "");
    this.emit("modal-open");
  }

  close(reason = "method") {
    const dialog = this.$("dialog");
    if (!dialog.open) return;
    this.#reason = reason;
    dialog.close();
  }

  onClosed() {
    this.removeAttribute("open");
    this.#opener?.focus();
    this.#opener = null;
    this.emit("modal-close", { reason: this.#reason });
  }

  onBackdropClick(event) {
    const dialog = this.$("dialog");
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    const inside =
      event.clientX >= box.left && event.clientX <= box.right &&
      event.clientY >= box.top && event.clientY <= box.bottom;
    if (!inside) this.close("backdrop");
  }
}

/** document.activeElement stops at a shadow host, so look inside it too. */
function findFocused() {
  let element = document.activeElement;
  while (element?.shadowRoot?.activeElement) element = element.shadowRoot.activeElement;
  return element;
}

// One listener on the document serves every data-modal-open button.
document.addEventListener("click", (event) => {
  const trigger = event.target.closest?.("[data-modal-open]");
  if (!trigger) return;
  const modal = document.getElementById(trigger.dataset.modalOpen);
  if (modal instanceof UniModal) modal.show();
});

define("uni-modal", UniModal);
