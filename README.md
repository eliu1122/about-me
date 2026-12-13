# liu-eric.com

Yun-Chung (Eric) Liu's personal site. Plain HTML/CSS/JS; pushing to `main` deploys it to GitHub Pages, on the domain in `CNAME`.

In progress: adding sensor projects to the site.

```bash
python3 -m http.server 8000   # http://localhost:8000
```

| Path | Contents |
| --- | --- |
| `index.html` | The page |
| `*-prd.html` | PRDs: Footnote (linked from its card), Caseline (not linked yet) |
| `css/styles.css` | Styles; tokens in `:root` |
| `js/` | `main.js`: nav, theme, slideshow, demos. `analytics.js`: PostHog, off on localhost; `?notrack=1` excludes your browser (`=0` undoes) |
| `media/` | Images, video, résumé ([inventory](media/README.md)) |
