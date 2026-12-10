import { defineConfig } from 'vite';

// Relative base: the build works at /<repo-name>/ on GitHub Pages whatever the repo is called.
export default defineConfig({
  base: './',
  build: { target: 'es2022' },
});
