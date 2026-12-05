// After build: prefix root-relative href/src/action in dist/*.html with BASE_PATH (GitHub Pages project sites).
// No-op when BASE_PATH is empty or "/". Astro already prefixes its own asset links.
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
const base = (process.env.BASE_PATH || '').replace(/\/+$/, '');
if (!base) { console.log('apply-base: no BASE_PATH, nothing to do'); process.exit(0); }
let files = 0, edits = 0;
const walk = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (f.endsWith('.html')) fix(p); } };
function fix(p) {
  const src = readFileSync(p, 'utf8');
  const out = src.replace(/\b(href|src|action)="\/(?!\/)([^"]*)"/g, (m, a, rest) => {
    const full = '/' + rest;
    if (full === base || full.startsWith(base + '/')) return m;
    edits++; return `${a}="${base}${full}"`;
  });
  if (out !== src) { writeFileSync(p, out); files++; }
}
walk('dist');
console.log(`apply-base: ${edits} links in ${files} files prefixed with ${base}`);
