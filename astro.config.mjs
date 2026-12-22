import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://masonlab.one',
  trailingSlash: 'always',
  build: { format: 'directory' },
});
