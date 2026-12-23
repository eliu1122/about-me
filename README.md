# liu-eric.com

Yun-Chung (Eric) Liu's personal site. Plain HTML/CSS/JS; pushing to `main` deploys it to GitHub Pages, on the domain in `CNAME`.

In progress: adding sensor projects to the site.

## Run locally

```bash
python3 -m http.server 8000   # then open http://localhost:8000
```

## Files


| Path | Contents |
| --- | --- |
| `index.html` | The page |
| `*-prd.html` | PRDs: Footnote (linked from its card), Caseline (not linked yet) |
| `css/styles.css` | Styles; tokens in `:root` |
| `js/` | `main.js`: nav, theme, slideshow, the Observability tabs, the video switcher. `analytics.js`: PostHog, off on localhost; `?notrack=1` excludes your browser (`=0` undoes) |
| `media/` | Images, video, résumé ([inventory](media/README.md)) |

## Accessibility

Rules to keep when editing:

- **Contrast:** text reaches 4.5:1 in light and dark mode. `--faint` is for decoration (dots, illustration fills), never text.
- **Landmarks:** each `<section>` names itself after its heading with `aria-labelledby`.
- **Tabs:** tabbed demos use `role="tab"` and respond to the arrow keys, Home and End. Only the selected tab is in the Tab order.
- **Layout:** no sideways scrolling at 375 px wide or at 200% zoom.
