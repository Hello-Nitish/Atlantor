// Fails if a raw hex colour appears in src/ outside src/styles/tokens.css (plan section 12).
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, sep } from 'node:path';
const hex = /#[0-9a-fA-F]{3,8}\b/g;
let bad = 0;
const walk = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (/\.(css|astro)$/.test(f) && !p.endsWith(['styles','tokens.css'].join(sep))) {
  readFileSync(p, 'utf8').split('\n').forEach((line, i) => { const code = line.replace(/href="#[^"]*"/g, '').replace(/<meta name="theme-color"[^>]*>/, ''); const m = code.match(hex); if (m) { bad++; console.error(`${p}:${i+1} raw colour ${m.join(', ')}`); } }); } } };
walk('src');
if (bad) { console.error(`check:tokens FAILED (${bad})`); process.exit(1); }
console.log('check:tokens OK');
