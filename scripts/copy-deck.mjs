// Writes docs/copy-deck.md: all visible page copy in one file, for Murugesan and the CA to read (Gate 3).
// Run after a build. Build with PUBLIC_INCLUDE_DRAFTS=1 to include draft articles.
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
const pages = [];
const walk = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (f.endsWith('.html')) pages.push(p); } };
walk('dist');
const text = (h) => h.replace(/<(script|style)[\s\S]*?<\/\1>/g, '').replace(/<\/(p|h[1-6]|li|div|section|summary|details|tr)>/g, '\n').replace(/<br\s*\/?>/g, '\n').replace(/<[^>]+>/g, '')
  .replace(/&amp;/g, '&').replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&middot;|&#183;/g, '·').split('\n').map((l) => l.trim()).filter(Boolean).join('\n');
let out = '# ATLANTOR copy deck\nGenerated from the built site. Review every line; unsigned claims do not ship (see claims-log.md).\n';
for (const p of pages.sort()) {
  const html = readFileSync(p, 'utf8');
  const main = html.match(/<main[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? '';
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '';
  const url = '/' + p.split(String.fromCharCode(92)).join('/').replace(/^dist\//, '').replace(/index\.html$/, '');
  out += `\n---\n## ${url}  (${title})\n\n${text(main)}\n`;
}
writeFileSync('docs/copy-deck.md', out);
console.log(`copy-deck: ${pages.length} pages written to docs/copy-deck.md`);
