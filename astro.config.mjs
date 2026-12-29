import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { loadEnv } from 'vite';

const env = loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), '');
const site = env.SITE_URL || 'https://example.com';

if (!env.SITE_URL) {
  console.warn(
    '\n[tesron] SITE_URL is not set. Canonical links and the sitemap use https://example.com,\n' +
      '[tesron] and pages are marked noindex. Set SITE_URL before launch.\n',
  );
}

export default defineConfig({
  site,
  trailingSlash: 'always',
  integrations: [sitemap()],
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  // One request paints the page: styles ship inside the HTML.
  build: { inlineStylesheets: 'always' },
  // scene3d.js is loaded on demand after first paint, so its size is expected.
  vite: { build: { chunkSizeWarningLimit: 700 } },
});
