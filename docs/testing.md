# Test evidence

Run on 29 December 2026 in Chromium, from a local server. Repeat the Lighthouse and validator checks on the published URL before submitting, and take your own screenshots for the report.

## Automated component tests

Open `/tests/` to run them. Result: **30 of 30 passed**. The harness is `tests/harness.js`; the tests are in `tests/unikit.test.js`.

## W3C validator

The Nu HTML Checker (`vnu-jar` 26.12.22, the same engine as validator.w3.org) was run on all 17 HTML pages and every CSS file. Result: **no errors and no warnings**.

## Accessibility scan

axe-core, with the WCAG 2.0, 2.1 and 2.2 A/AA rules and best-practice rules: 23 scans at 1280px and 23 at 360px, including open dialogs. Result: **no violations**. Automated scans do not catch everything, so test with a screen reader too.

## Lighthouse

| Page | Mode | Performance | Accessibility | Best practices | SEO | Layout shift |
| --- | --- | --- | --- | --- | --- | --- |
| index | mobile | 100 | 100 | 100 | 100 | 0.013 |
| index | desktop | 100 | 100 | 100 | 100 | 0 |
| components | mobile | 100 | 100 | 100 | 100 | 0 |
| components | desktop | 100 | 100 | 100 | 100 | 0 |
| getting-started | mobile | 100 | 100 | 100 | 100 | 0 |
| getting-started | desktop | 100 | 100 | 100 | 100 | 0 |
| theming | mobile | 100 | 100 | 100 | 100 | 0 |
| theming | desktop | 100 | 100 | 100 | 100 | 0 |
| style-guide | mobile | 100 | 100 | 100 | 100 | 0 |
| style-guide | desktop | 100 | 100 | 100 | 100 | 0 |
| demos/engineering | mobile | 99 | 100 | 100 | 100 | 0.065 |
| demos/engineering | desktop | 100 | 100 | 100 | 100 | 0.001 |
| demos/arts | mobile | 99 | 100 | 100 | 100 | 0.065 |
| demos/arts | desktop | 100 | 100 | 100 | 100 | 0.001 |
| components/data-table | mobile | 100 | 100 | 100 | 100 | 0.037 |
| components/data-table | desktop | 100 | 100 | 100 | 100 | 0.011 |

A local server has almost no network delay, so published performance scores will be lower.

## Keyboard and layout tests

These used real key presses and clicks in a browser.

| Test | Expected | Result |
| --- | --- | --- |
| Enter on "Choose this course" | Dialog opens | Pass |
| Tab six times in the dialog | Focus never reaches the page behind | Pass |
| Escape | Dialog closes and focus returns to the button | Pass |
| Escape after opening a course card's dialog | Focus returns to that card | Pass |
| Arrow keys, Home, End in tabs, nav and accordion | Focus moves and wraps | Pass |
| Search "table" on the components page | 1 component | Pass |
| Search "zzz" | "No components match" message | Pass |
| All 12 Copy buttons | Exact code is on the clipboard and the label says Copied | Pass |
| All 12 Copy buttons with the Clipboard API blocked | Same result through the fallback | Pass |
| Page opened as a file (`file://`) | Red notice explains how to open it | Pass |
| Research, People, View all courses (both demos) | Correct dialog opens | Pass |
| Mobile Menu button | Opens, closes after a choice, `aria-expanded` stays correct | Pass |
| All links and `#` anchors | Every target exists | Pass |
| Page width at 320, 360, 640, 1280 and 1920px | No sideways scrolling on any of the 17 pages | Pass |

640px is the width a 1280px screen has at 200% zoom.

## Bugs found and fixed

| Bug | How it was found | Fix |
| --- | --- | --- |
| `<data-table src>` downloaded its file twice | Two requests for each table in the network log | `base.js` ignores attribute changes until the element is connected; a test now checks for one request |
| Demo pages jumped while loading (layout shift 0.87) | Lighthouse | `tokens.css` reserves space for components that are not defined yet; now 0.065 |
| Documentation menu collapsed late on phones (0.13) | Lighthouse | Collapsed in CSS with `@media (scripting: enabled)` |
| Heading levels skipped from h1 to h3 on the home page | axe-core and Lighthouse | New `heading-level` attribute on `<course-card>` |
| Copy buttons gave no feedback when the page was opened as a file | Reported by a group member | Added `start.bat`, a notice on `file://` pages and a second copy method |
| `name` was not a valid attribute on `<uni-header>` | W3C validator | Renamed to `heading`, matching the other components |
