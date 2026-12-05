// Fails if any internal href in dist/ points at a missing page or file.
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';
const base = (process.env.BASE_PATH || '').replace(/\/+$/, '');
let bad = 0, pages = 0;
const walk = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (f.endsWith('.html')) check(p); } };
function check(file) {
  pages++;
  for (const m of readFileSync(file, 'utf8').matchAll(/href="([^"]+)"/g)) {
    const h = m[1].split('#')[0].split('?')[0];
    if (!h || /^(https?:|mailto:|tel:)/.test(h) || !h.startsWith('/')) continue;
    const hh = base && (h === base || h.startsWith(base + '/')) ? h.slice(base.length) || '/' : h;
    if (base && hh === h) { bad++; console.error(`${file}: link not under base ${base}: ${h}`); continue; }
    const t = join('dist', hh);
    if (!(existsSync(t) && statSync(t).isFile()) && !existsSync(join(t, 'index.html'))) { bad++; console.error(`${file}: broken ${h}`); }
  }
}
walk('dist');
if (bad) { console.error(`check:links FAILED (${bad})`); process.exit(1); }
console.log(`check:links OK (${pages} pages)`);
