import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://masonlab.one',
  trailingSlash: 'always',
  markdown: { shikiConfig: { theme: 'github-dark' } },
  build: { format: 'directory' },
});
