# Yijie Pan — personal website

Source for my academic website: plain HTML, CSS and one script, built with Vite.
Pushing to `main` builds and deploys the site to GitHub Pages via
`.github/workflows/deploy.yml`.

- `index.html`: home page. The picture for each field is drawn by `public/building.js`.
- `papers.html`: papers and abstracts.
- `talks.html`: talks, notes and service. Note PDFs live in `public/notes/`.
- `links.html`: seminars and programs for visitors.
- `cv/cv.html`: source of `public/cv.pdf`.

To add a paper, add an `<article>` to `papers.html`, its title to the right
field in `index.html`, and a circle with the same id to `public/building.js`.

## Run locally

Requires Node.js.

```bash
npm install
npm run dev
```
