// Tool self-test site. Uses qa-fixture/qa.config.json through QA_CONFIG.
import { defineConfig } from 'astro/config';
import { cfg } from '../scripts/lib/config.mjs';

export default defineConfig({
  site: cfg.seo.siteUrl ? new URL(cfg.seo.siteUrl).origin : undefined, // set once the GitHub account or domain is known
  base: cfg.basePath,
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
  server: { host: '127.0.0.1', port: cfg.devPort },
  vite: { server: { strictPort: true } },
  devToolbar: { enabled: false },
});
