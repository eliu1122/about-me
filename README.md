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

Keep these when editing:

- Text colors reach 4.5:1 contrast in both themes. `--faint` is for decoration only (dots, illustration fills), never text.
- Each `<section>` points at its heading with `aria-labelledby`, so screen readers list it as a landmark.
- Tabbed demos use `role="tab"` with arrow-key, Home and End support; only the selected tab is in the Tab order.
- Check new layouts at 375 px wide and at 200% zoom for sideways scrolling.
