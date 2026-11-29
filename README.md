# liu-eric.com

Yun-Chung (Eric) Liu's personal site: plain HTML/CSS/JS, no build step. Pushing to `main` deploys it.

```bash
python3 -m http.server 8000   # http://localhost:8000
```

| Path | Contents |
| --- | --- |
| `index.html` | Page content |
| `footnote-prd.html` | Footnote PRD, linked from its project card |
| `caseline-prd.html` | Caseline PRD, not linked from the page yet |
| `css/styles.css` | Styles; tokens in `:root` |
| `js/main.js` | Nav, theme, slideshow, demos |
| `js/analytics.js` | PostHog, off on localhost; `?notrack=1` stops counting you in that browser, `?notrack=0` undoes it |
| `CNAME` | Custom domain for GitHub Pages; keep it |
| `media/` | Images, video, résumé ([inventory and how to add](media/README.md)) |
