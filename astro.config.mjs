// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Host-agnostic: works at a domain root (custom domain, Vercel) or under /repo-name (GitHub Pages project site).
// BASE_PATH example: /atlantor-site   SITE_URL example: https://user.github.io
const base = process.env.BASE_PATH || '/';
export default defineConfig({
  site: process.env.SITE_URL || undefined,
  base,
  trailingSlash: 'always',
  // Sitemap needs an absolute SITE_URL; without it the site simply has no sitemap yet.
  integrations: process.env.SITE_URL ? [sitemap({ filter: (u) => !/\/(thank-you|404)\/?$/.test(u) })] : [],
});
