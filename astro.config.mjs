// @ts-check
import { defineConfig } from 'astro/config';

// Host-agnostic: works at a domain root (custom domain, Vercel) or under /repo-name (GitHub Pages project site).
// BASE_PATH example: /atlantor-site   SITE_URL example: https://user.github.io
const base = process.env.BASE_PATH || '/';
export default defineConfig({
  site: process.env.SITE_URL || undefined,
  base,
  trailingSlash: 'always',
});
