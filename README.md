# UniKit: Web Components design system

SEN 313, Group 13, Project 13. Eight reusable, accessible components that any department can drop into a plain HTML page. Standard HTML, CSS and JavaScript only: no framework, no CSS library, no build step.

## Run it

**On Windows, double-click `start.bat`.** It starts a small web server and opens the site. Nothing needs installing. Keep its window open while you use the site.

On any system you can instead run `python -m http.server 8000` in this folder and open <http://localhost:8000>.

Opening `index.html` directly does not work: browsers block module scripts on `file://`, so the page shows a red notice.

- Tests: <http://localhost:8000/tests/>
- Smallest possible page: <http://localhost:8000/starter.html>

## "Drop your course-card into a brand-new page. What is needed?"

Copy `tokens.css`, `unikit.js`, `src/` and `assets/fonts/` beside the page, then write:

```html
<link rel="stylesheet" href="tokens.css">
<course-card code="SEN 313" title="Internet Programming" credits="3"></course-card>
<script type="module" src="unikit.js"></script>
```

Serve it over HTTP. `starter.html` is exactly this. Once the site is published, another page can use the full URLs of the two files instead of copying anything, because the browser finds `src/` relative to `unikit.js`. The host must allow cross-origin requests for that; test yours.

## Folders

| Path | What it holds |
| --- | --- |
| `tokens.css` | Design tokens (CSS custom properties) |
| `unikit.js` | Entry point that registers all eight elements |
| `src/base.js` | Shared base class, keyboard helper, event helper |
| `src/*.js` | One file for each component |
| `index.html`, `components.html`, `getting-started.html`, `theming.html`, `style-guide.html` | Documentation site |
| `components/` | Reference page for each component: live example, attributes, events, keyboard |
| `demos/` | Engineering and Arts pages: same components, two themes |
| `assets/themes.css` | The two themes (token overrides only) |
| `data/` | Course data used by the demos |
| `tests/` | Test harness and 30 tests |
| `docs/` | Test evidence and notes for the report |

## Publish on GitHub Pages

1. Create a repository and push the contents of this folder to `main`.
2. Open **Settings > Pages**, choose **Deploy from a branch**, then `main` and `/ (root)`.
3. GitHub gives you an HTTPS address. Add it, and the repository link, to the report.

The brief requires commits from every member, and marks the history. Each person should commit the part they own and can explain.

## AI declaration

The brief says AI use must be declared in the report. AI (Claude) was used to write this code from the group's Figma design. The brief allows AI "to explain concepts or review code", so check with the lecturer that this use is acceptable before submitting. Every member must be able to explain every line submitted.

DM Sans and DM Mono are used under the SIL Open Font License (see `assets/fonts/`).
