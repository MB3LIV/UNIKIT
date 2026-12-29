import { UniElement, html, css, define } from "./base.js";

const collator = new Intl.Collator("en", { numeric: true, sensitivity: "base" });

/** Compares two cell strings. Empty cells always go last. */
function compareCells(a, b, direction) {
  if (a === "" || b === "") return (a === "") - (b === "");
  return collator.compare(a, b) * (direction === "descending" ? -1 : 1);
}

/**
 * <data-table>: accessible table with optional sorting.
 *
 * Data comes from a normal <table> child (which still shows if JavaScript
 * fails), from a JSON file named by `src`, or from the `data` property.
 *
 * Attributes: caption, sortable, src
 * Property:   data = { columns: string[], rows: (string | number)[][] }
 * Events:     table-sort { column, index, direction }, table-error { message }
 * Keyboard:   Tab to a column heading, then Enter or Space to sort
 */
export class DataTable extends UniElement {
  static observedAttributes = ["caption", "sortable", "src"];

  static template = html(`
    <div class="scroller" part="scroller">
      <table>
        <caption></caption>
        <thead><tr></tr></thead>
        <tbody></tbody>
      </table>
    </div>
    <p class="message" hidden></p>
    <div class="visually-hidden" role="status"></div>
  `);

  static styles = css(`
    .scroller { overflow-x: auto; border-radius: var(--uni-table-radius, 0); background: var(--uni-color-surface, #fff); }
    table { width: 100%; border-collapse: collapse; font-size: 0.9375rem; }
    caption { padding: 0.75rem 1rem; color: var(--uni-color-text, #203040); font-weight: 700; text-align: left; }
    th, td {
      height: 3.4375rem;
      padding: 0.5rem 1rem;
      border-bottom: 1px solid var(--uni-color-border, #d5dcdc);
      font-weight: 400;
      text-align: left;
    }
    thead th { background: var(--_soft); color: var(--uni-color-primary, #0f6b63); font-weight: 700; white-space: nowrap; }
    tbody tr:hover { background: color-mix(in srgb, var(--_soft) 45%, white); }
    button {
      display: inline-flex;
      align-items: center;
      gap: 0.375rem;
      min-height: 2rem;
      padding: 0;
      border: 0;
      background: none;
      font-weight: inherit;
    }
    button:hover { text-decoration: underline; }
    /* The arrow appears on hover, on focus, and on the sorted column. */
    .arrow { opacity: 0; font-size: 0.75em; }
    button:hover .arrow, button:focus-visible .arrow { opacity: 0.6; }
    [aria-sort="ascending"] .arrow, [aria-sort="descending"] .arrow { opacity: 1; }
    .message { margin: 0; padding: 1rem; color: var(--uni-color-muted, #5a6675); }
  `);

  #columns = [];
  #rows = [];
  #sort = { index: -1, direction: "none" };

  constructor() {
    super();
    // A scrolling region must be focusable so keyboard users can scroll it.
    this.resizeObserver = new ResizeObserver(() => this.updateScroller());
  }

  connectedCallback() {
    super.connectedCallback();
    this.resizeObserver.observe(this);
    if (this.hasAttribute("src")) return;
    this.readChildTable();
    this.childObserver ??= new MutationObserver(() => this.readChildTable());
    this.childObserver.observe(this, { childList: true, subtree: true, characterData: true });
  }

  disconnectedCallback() {
    this.resizeObserver.disconnect();
    this.childObserver?.disconnect();
  }

  get data() {
    return { columns: [...this.#columns], rows: this.#rows.map((row) => [...row]) };
  }

  set data({ columns = [], rows = [] }) {
    this.#columns = columns.map(String);
    this.#rows = rows.map((row) => row.map((cell) => String(cell ?? "")));
    this.#sort = { index: -1, direction: "none" };
    this.render();
  }

  update(changed) {
    if (this.hasAttribute("src") && (!changed || changed === "src")) this.load();
    this.render();
  }

  readChildTable() {
    const table = this.querySelector("table");
    if (!table) return;
    const readRow = (row) => [...row.cells].map((cell) => cell.textContent.trim());
    const [head, ...body] = [...table.rows].map(readRow);
    this.data = { columns: head, rows: body };
  }

  async load() {
    const url = this.getAttribute("src");
    this.showMessage("Loading…");
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      if (url === this.getAttribute("src")) this.data = data;
    } catch (error) {
      this.showMessage("This table could not be loaded. Please try again later.");
      this.emit("table-error", { message: error.message });
    }
  }

  showMessage(text) {
    this.setText(".message", text);
    this.$(".scroller").hidden = Boolean(text);
  }

  render() {
    if (this.#columns.length === 0) return;
    this.showMessage("");
    this.setText("caption", this.getAttribute("caption"));
    this.$("thead tr").replaceChildren(...this.#columns.map((name, i) => this.createHeading(name, i)));
    this.renderRows();
    this.updateScroller();
  }

  renderRows() {
    this.$("tbody").replaceChildren(
      ...this.sortedRows().map((cells) => {
        const row = document.createElement("tr");
        cells.forEach((text, index) => {
          const cell = document.createElement(index === 0 ? "th" : "td");
          if (index === 0) cell.scope = "row";
          cell.textContent = text;
          row.append(cell);
        });
        return row;
      })
    );
  }

  createHeading(name, index) {
    const heading = document.createElement("th");
    heading.scope = "col";
    if (!this.hasAttribute("sortable")) {
      heading.textContent = name;
      return heading;
    }
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = name;
    const arrow = document.createElement("span");
    arrow.className = "arrow";
    arrow.setAttribute("aria-hidden", "true");
    button.append(arrow);
    button.addEventListener("click", () => this.sortBy(index));
    heading.append(button);
    this.markHeading(heading, index);
    return heading;
  }

  markHeading(heading, index) {
    const direction = index === this.#sort.index ? this.#sort.direction : "none";
    heading.setAttribute("aria-sort", direction);
    heading.querySelector(".arrow").textContent = direction === "descending" ? "▼" : "▲";
  }

  sortedRows() {
    const { index, direction } = this.#sort;
    if (index === -1) return this.#rows;
    // A copy is sorted, so the original order is never lost.
    return [...this.#rows].sort((a, b) => compareCells(a[index] ?? "", b[index] ?? "", direction));
  }

  /** Sorts by a column. Repeating the call reverses the direction. */
  sortBy(index, direction) {
    if (!(index in this.#columns)) return;
    const reverse = this.#sort.index === index && this.#sort.direction === "ascending";
    this.#sort = { index, direction: direction ?? (reverse ? "descending" : "ascending") };
    // Only rows are redrawn: replacing the headings would lose keyboard focus.
    this.renderRows();
    this.shadowRoot.querySelectorAll("thead th").forEach((heading, i) => {
      if (heading.querySelector("button")) this.markHeading(heading, i);
    });
    const column = this.#columns[index];
    this.$("[role=status]").textContent = `Sorted by ${column}, ${this.#sort.direction}`;
    this.emit("table-sort", { column, index, direction: this.#sort.direction });
  }

  updateScroller() {
    const scroller = this.$(".scroller");
    if (scroller.scrollWidth > scroller.clientWidth + 1) {
      scroller.tabIndex = 0;
      scroller.setAttribute("role", "region");
      scroller.setAttribute("aria-label", this.getAttribute("caption") ?? "Scrollable table");
    } else {
      ["tabindex", "role", "aria-label"].forEach((name) => scroller.removeAttribute(name));
    }
  }
}

define("data-table", DataTable);
