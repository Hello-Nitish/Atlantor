import type { APIRoute } from 'astro';
// Blocks all crawlers until PUBLIC_INDEXABLE=1 (set at go-live, Gate 4).
export const GET: APIRoute = ({ site }) => {
  const indexable = import.meta.env.PUBLIC_INDEXABLE === '1';
  const lines = indexable
    ? ['User-agent: *', 'Allow: /', ...(site ? [`Sitemap: ${new URL('sitemap-index.xml', site).href}`] : [])]
    : ['User-agent: *', 'Disallow: /'];
  return new Response(lines.join('\n') + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
