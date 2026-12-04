# media/

`index.html` uses these exact filenames; rename one, update its `src`.

| File | Where it shows |
| --- | --- |
| `profile.jpg` | Contact portrait, 4:5; crop via `.portrait img` `object-position` |
| `fridayflicks.png` | FridayFlicks phone screenshot |
| `manim-lesson-builder/lesson.mp4`, `poster.jpg` | Manim math lesson and poster |
| `manim-lesson-builder/history-lesson.mp4`, `history-poster.jpg` | Manim history lesson and poster |
| `sec-simplifier/footnote-app.png` | Footnote app screenshot |
| `Yun_Chung_(Eric)_Liu_Resume.pdf` | Nav and Contact. Replace in place, then bump "Updated …" in `index.html` |
| `og-card.png` | 1200×630 link preview. Still shows the old desk art; re-render it from the hero |

The hero slideshow reuses `history-poster.jpg`, `footnote-app.png` and `fridayflicks.png`; its Run Bear Run! cover loads from itch.io.

`bear-run/`, `fridayflicks/`, `work/ford/` and `work/morningstar/` are empty placeholders.

## Adding media

Put the file in `media/` and add a figure to `index.html` (`<img>` works the same way):

```html
<!-- mp4s under ~20 MB; embed anything bigger (Slides, YouTube, Loom, PDF) -->
<figure class="media">
  <video src="media/project/demo.mp4" controls playsinline poster="media/project/poster.jpg"></video>
</figure>
<figure class="media media--embed">
  <iframe src="EMBED_URL" title="Walkthrough" allowfullscreen loading="lazy"></iframe>
</figure>
```
