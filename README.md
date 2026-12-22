# Keith Chan

[Open the site](https://potatoguy339.github.io/) · [Add an exploration](https://github.com/PotatoGuy339/potatoguy339.github.io/new/main/_explorations)

GitHub Pages builds this site with Jekyll on every push to `main`. The repository and its history are public.

## Publish a page

1. Copy the [Markdown template](template.md) or the [HTML template](template.html).
2. Use **Add an exploration** above. Name the file something like `ice-ripples.md` in `_explorations/`.
3. Paste the template, change the title, date and summary, then write the page. Keep the opening and closing lines of three dashes.
4. Commit to `main`. Check [Actions](https://github.com/PotatoGuy339/potatoguy339.github.io/actions) for the build. The page appears under Explorations, newest first, at `/explorations/ice-ripples/`.

For equations, set `math: true` and use the double dollar signs shown in the template. Upload figures to `assets/images/` and videos to `assets/videos/`. Keep drafts and private material outside the repository.

## Edit existing content

| Content | File |
| --- | --- |
| Introduction and navigation | [index.html](index.html) |
| Project summaries and music | [_includes/](_includes/) |
| Greenland interactive pages | [explorations/](explorations/) |
| Books and filters | [reading.html](reading.html) |
| CV | [cv.html](cv.html) |
| Appearance and page layout | [style.css](style.css) and [_layouts/exploration.html](_layouts/exploration.html) |
| Drumhead animation, videos and slider | [wave.js](wave.js) |

Use the pencil button on GitHub for small edits. For larger changes, open the repository folder in VS Code, then use Source Control to commit and push. With Jekyll installed, run `jekyll serve` from this folder for a local preview at http://localhost:4000/.
