import { UniElement, html, css, define } from "./base.js";

/**
 * <course-card>: short summary of one course.
 *
 * Attributes: code, title, credits, department, href, action, heading-level (2 to 6),
 *             variant ("link" | "button")
 * Slot:       default (optional extra text)
 * Event:      course-select { code, title, credits, href }, cancelable
 */
export class CourseCard extends UniElement {
  static observedAttributes = ["code", "title", "credits", "department", "href", "action", "heading-level"];

  static template = html(`
    <article part="card">
      <p class="eyebrow" part="eyebrow"></p>
      <h3 part="title"></h3>
      <p class="meta" part="meta"></p>
      <slot></slot>
      <a class="action" part="action"><span class="label"></span><span class="arrow" aria-hidden="true"> →</span></a>
    </article>
  `);

  static styles = css(`
    :host { height: 100%; }
    article {
      position: relative;
      display: flex;
      flex-direction: column;
      height: 100%;
      padding: var(--uni-space-6, 1.5rem);
      border-top: var(--uni-card-accent, 0) solid var(--uni-color-primary, #0f6b63);
      border-radius: var(--uni-card-radius, var(--uni-radius, 0.75rem));
      background: var(--uni-color-surface, #fff);
      box-shadow: var(--uni-shadow, 0 0.5rem 1.5rem rgb(32 48 64 / 10%));
      transition: transform 160ms ease, box-shadow 160ms ease;
    }
    article:hover { transform: translateY(-4px); box-shadow: 0 1rem 2rem rgb(32 48 64 / 16%); }
    p, h3 { margin: 0; }
    .eyebrow {
      color: var(--uni-color-primary, #0f6b63);
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }
    h3 {
      margin-top: var(--uni-space-4, 1rem);
      font-size: 1.25rem;
      font-weight: 500;
      letter-spacing: -0.02em;
      line-height: 1.3;
      overflow-wrap: anywhere;
    }
    .meta { margin-block: 1.25rem; color: var(--uni-color-muted, #5a6675); font-size: 0.9375rem; }
    .action {
      margin-top: auto;
      color: var(--uni-color-primary, #0f6b63);
      font-size: 0.875rem;
      font-weight: 700;
      text-decoration: none;
    }
    /* Stretches the link over the whole card: one generous click target. */
    .action::after { content: ""; position: absolute; inset: 0; border-radius: inherit; }
    .action:hover { text-decoration: underline; }
    .action:focus-visible { outline: none; }
    .action:focus-visible::after {
      border-radius: var(--uni-card-radius, var(--uni-radius, 0.75rem));
      outline: 3px solid var(--uni-color-focus, #b35c00);
      outline-offset: 2px;
    }

    :host([variant="button"]) .meta { margin-block: var(--uni-space-2, 0.5rem) 1.25rem; }
    :host([variant="button"]) .arrow { display: none; }
    :host([variant="button"]) h3 { margin-top: var(--uni-space-8, 2rem); font-size: 1.375rem; font-weight: 400; }
    :host([variant="button"]) .action {
      padding: 0.6875rem 1rem;
      border-radius: calc(var(--uni-radius, 0.75rem) * 0.67);
      background: var(--uni-color-primary, #0f6b63);
      color: var(--uni-color-on-primary, #fff);
      font-size: 0.9375rem;
      text-align: center;
    }
    :host([variant="button"]) article:hover .action { background: var(--_strong); text-decoration: none; }
  `);

  constructor() {
    super();
    const action = this.$(".action");
    action.addEventListener("click", (event) => this.select(event));
    action.addEventListener("keydown", (event) => {
      // Without href the action behaves as a button, so Space must work too.
      if (event.key === " " && !this.hasAttribute("href")) {
        event.preventDefault();
        action.click();
      } else if (event.key === "Enter" && !this.hasAttribute("href")) {
        action.click();
      }
    });
  }

  get creditsText() {
    const credits = this.getAttribute("credits");
    if (!credits) return "";
    return `${credits} ${Number(credits) === 1 ? "credit" : "credits"}`;
  }

  update() {
    const code = this.getAttribute("code");
    const department = this.getAttribute("department");
    const title = this.getAttribute("title") ?? "Untitled course";

    // With a department, the code moves down beside the credits.
    this.setText(".eyebrow", department ?? code);
    this.setText("h3", title);
    this.$("h3").ariaLevel = this.getAttribute("heading-level") ?? "3";
    this.setText(".meta", [department && code, this.creditsText].filter(Boolean).join(" · "));

    const action = this.$(".action");
    this.$(".label").textContent = this.getAttribute("action") ?? "View course";
    action.setAttribute("aria-label", `${this.$(".label").textContent}: ${title}`);
    if (this.hasAttribute("href")) {
      action.href = this.getAttribute("href");
      action.removeAttribute("role");
      action.removeAttribute("tabindex");
    } else {
      action.removeAttribute("href");
      action.setAttribute("role", "button");
      action.tabIndex = 0;
    }
  }

  select(event) {
    const proceed = this.emit(
      "course-select",
      {
        code: this.getAttribute("code"),
        title: this.getAttribute("title"),
        credits: Number(this.getAttribute("credits")) || 0,
        href: this.getAttribute("href"),
      },
      { cancelable: true }
    );
    if (!proceed) event.preventDefault();
  }
}

define("course-card", CourseCard);
