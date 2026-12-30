import {defineConfig} from 'vite';

export default defineConfig({
  // Relative paths, so the site also works in a GitHub Pages sub-directory
  base: './',
  build: {rollupOptions: {input: ['index.html', 'papers.html', 'talks.html', 'links.html']}},
});
