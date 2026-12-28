import { defineConfig } from 'vite';

// Plain static site: no plugins, no external requests at runtime.
// Relative base so the built page also works from a sub-path.
export default defineConfig({
  base: './',
});
