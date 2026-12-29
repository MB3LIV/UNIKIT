/**
 * Shared foundation for every UniKit component.
 *
 * A component supplies three static members and an update() method:
 *   static template            <template> cloned into the shadow root
 *   static styles              CSSStyleSheet used by that shadow root
 *   static observedAttributes  attributes that trigger update()
 */

/** Creates a <template>. It is parsed once and cloned for each instance. */
export function html(markup) {
  const template = document.createElement("template");
  template.innerHTML = markup;
  return template;
}

/** Creates a stylesheet that all instances share instead of copying. */
export function css(text) {
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(text);
  return sheet;
}

/*
 * --_soft and --_strong are derived here, on :host, rather than in tokens.css.
 * That way they are recalculated wherever a container overrides the primary.
 */
const baseStyles = css(`
  :host {
    --_soft: color-mix(in srgb, var(--uni-color-primary, #0f6b63) 9%, white);
    --_strong: color-mix(in srgb, var(--uni-color-primary, #0f6b63) 80%, black);
    display: block;
    color: var(--uni-color-text, #203040);
    font-family: var(--uni-font-family, system-ui, sans-serif);
    font-size: var(--uni-font-size, 1rem);
    line-height: var(--uni-line-height, 1.6);
  }
  :host([hidden]) { display: none !important; }
  *, *::before, *::after { box-sizing: border-box; }
  [hidden] { display: none !important; }
  button { font: inherit; color: inherit; cursor: pointer; }
  :focus-visible {
    outline: 3px solid var(--uni-color-focus, #b35c00);
    outline-offset: 2px;
  }
  .visually-hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { transition: none !important; animation: none !important; }
  }
`);

export class UniElement extends HTMLElement {
  static observedAttributes = [];

  constructor() {
    super();
    const { template, styles } = this.constructor;
    const root = this.attachShadow({ mode: "open" });
    root.adoptedStyleSheets = [baseStyles, styles];
    root.append(template.content.cloneNode(true));
  }

  connectedCallback() {
    this.isReady = true;
    this.update();
  }

  attributeChangedCallback(name, oldValue, newValue) {
    // Attributes written in the HTML arrive before connectedCallback, which
    // updates everything once. Only later changes need handling here.
    if (this.isReady && oldValue !== newValue) this.update(name);
  }

  /** Copies attributes into the shadow DOM. Overridden by each component. */
  update() {}

  /** Finds one element inside this component's shadow root. */
  $(selector) {
    return this.shadowRoot.querySelector(selector);
  }

  /** Writes text and hides the element when there is nothing to show. */
  setText(selector, value) {
    const element = this.$(selector);
    element.textContent = value ?? "";
    element.hidden = !value;
  }

  /**
   * Dispatches a custom event. `composed` lets it leave the shadow root and
   * `bubbles` lets a page listen on any ancestor.
   * @returns {boolean} false when a listener called preventDefault()
   */
  emit(name, detail = {}, { cancelable = false } = {}) {
    return this.dispatchEvent(
      new CustomEvent(name, { detail, cancelable, bubbles: true, composed: true })
    );
  }
}

/** Registers an element once, even if the script is loaded twice. */
export function define(name, constructor) {
  if (!customElements.get(name)) customElements.define(name, constructor);
}

/**
 * Works out which item an arrow, Home or End key should move to.
 * Tabs, nav and accordion share this so their keyboard behaviour matches.
 * @returns {number} the next index, or -1 when the key is not a movement key
 */
export function nextIndex(key, current, total, { previous, next }) {
  if (total === 0) return -1;
  if (key === next) return (current + 1) % total;
  if (key === previous) return (current - 1 + total) % total;
  if (key === "Home") return 0;
  if (key === "End") return total - 1;
  return -1;
}

let idCounter = 0;
/** Unique ids, used to link controls to panels with ARIA attributes. */
export const uniqueId = (prefix) => `${prefix}-${++idCounter}`;
