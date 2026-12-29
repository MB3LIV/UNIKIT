# Notes for the technical report

Facts about the code that the report asks for. Write the report in your own words.

## Architecture

```
page.html
  ├─ tokens.css ......... custom properties, inherited through every shadow root
  └─ unikit.js
       └─ src/uni-*.js, course-card.js, data-table.js
            └─ src/base.js (UniElement, define, nextIndex, html, css)

attribute or child content → update() → shadow DOM → user action → CustomEvent → page
```

## Design decisions

| Decision | Reason |
| --- | --- |
| Shadow DOM on every component | A department's own CSS cannot break a component, and component CSS cannot leak out |
| Tokens as custom properties | They are one of the few things that inherit through a shadow root, so theming needs no component changes |
| `<template>` cloned for each instance | The markup is parsed once |
| One shared stylesheet through `adoptedStyleSheets` | Twenty cards share one stylesheet object |
| Native `<dialog>` in the modal | The browser supplies the inert page, Escape and top layer |
| Links, tables and text stay in the page's HTML | They still show if JavaScript fails |
| Events use `bubbles` and `composed` | They leave the shadow root, so any framework or plain script can listen |
| `textContent` for all data | Course titles and JSON cannot inject HTML |

## Compared with React

| | UniKit | React |
| --- | --- | --- |
| Size, minified and gzipped | 8.2 KB for all 8 components (17.6 KB gzipped as shipped, without minifying) | 69.0 KB for React 19.3.1 and React DOM before any component is written |
| Build step | None | Normally needed for JSX |
| Learning curve | DOM APIs, element lifecycle, Shadow DOM. More manual updating | JSX, hooks, state and tooling. Updates are automatic |
| Interoperability | Works in plain HTML and inside frameworks | Components need React on the page |
| Longevity | Browser standards | Depends on the library's releases |
| Weaker at | Large apps with a lot of shared state; server rendering | Small additions to a static page |

Sizes were measured with esbuild and gzip. The React figure is a page that renders one empty paragraph.

## Internet and protocol points

- **HTTPS:** the Clipboard API used by the Copy buttons only works on HTTPS or localhost. Elsewhere the page falls back to the older copy command, then to selecting the code.
- **CORS:** module scripts are always fetched with CORS, which is why `file://` fails and why another site can only load `unikit.js` if the host sends `Access-Control-Allow-Origin`.
- **MIME types:** browsers refuse a module unless the server sends a JavaScript `Content-Type`.
- **Requests:** `unikit.js` leads to 9 small files in `src/`. HTTP/2 sends them over one connection. The trade-off for having no build step is one extra round trip to discover them.
- **HTTP errors:** `<data-table src>` checks the status code and shows a message, because `fetch()` does not fail on a 404.

## Limitations

- Needs a browser with `adoptedStyleSheets`, `color-mix()` and `<dialog>`. Internet Explorer is not supported.
- `<data-table>` keeps cell text only, not links or formatting inside cells, and has no paging.
- No server rendering: the header, alerts and cards are blank until the script runs.
- Course details, rooms and opening hours in the demos are sample data.
- Tested in Chromium only. Test Firefox, Safari and a screen reader.

## Differences from the Figma design

- In both demo mastheads the faculty name is white. The dark text in the design was too hard to read on the photograph.
- Component reference pages, the phone layouts and the dialogs were not in the design. They follow its style.
- The background images were recovered from the Figma screens, so areas hidden behind panels are blurred. Replace the files in `assets/img/` with the originals if you have them.
