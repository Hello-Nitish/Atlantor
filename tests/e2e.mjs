// Run: npm run build:pages && npm run test:e2e   (uses system Chrome; no downloads)
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { chromium } from 'playwright-core'; import AxeBuilder from '@axe-core/playwright';
const dist = path.resolve('dist'); const out = path.resolve('docs/test-evidence'); fs.mkdirSync(out, { recursive: true });
const mime = { '.html':'text/html', '.css':'text/css', '.js':'text/javascript', '.svg':'image/svg+xml', '.png':'image/png', '.woff2':'font/woff2', '.avif':'image/avif', '.webp':'image/webp', '.txt':'text/plain', '.xml':'text/xml' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(dist, p);
  if (!f.startsWith(dist) || !fs.existsSync(f)) { r.writeHead(404); return r.end(fs.readFileSync(path.join(dist,'404.html'))); }
  r.writeHead(200, { 'Content-Type': mime[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f)); }).listen(0);
const base = `http://localhost:${srv.address().port}`;
const pages = []; (function walk(d){ for (const e of fs.readdirSync(d,{withFileTypes:true})) { const p = path.join(d,e.name); if (e.isDirectory()) { if (!['_astro','brand'].includes(e.name)) walk(p); } else if (e.name==='index.html') pages.push('/'+path.relative(dist,d).split(path.sep).join('/')+(d===dist?'':'/')); } })(dist);
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
let fail = 0; const bad = (m) => { fail++; console.log('FAIL', m); };
for (const [w,h] of [[390,844],[1440,900]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: "reduce" }); // axe samples mid-animation frames, so test the static state
  const pg = await ctx.newPage();
  const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => m.type()==='error' && errs.push(m.text()));
  for (const u of pages) {
    await pg.goto(base+u); await pg.waitForLoadState('networkidle');
    const r = await new AxeBuilder({ page: pg }).exclude('.marquee').withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
    if (r.violations.length) bad(`axe ${w} ${u}: ${r.violations.map(v=>v.id+'('+v.nodes.length+')').join(', ')}`);
    const sw = await pg.evaluate(() => document.documentElement.scrollWidth); if (sw > w) bad(`overflow ${w} ${u}: ${sw}`);
    if (!(await pg.locator('h1').count() === 1)) bad(`h1 count ${u}`);
  }
  if (errs.length) bad('console errors: '+[...new Set(errs)].join(' | '));
  await ctx.close();
}
// keyboard: skip link is first tab stop
{ const ctx = await browser.newContext({ viewport:{width:1440,height:900} }); const pg = await ctx.newPage(); await pg.goto(base+'/'); await pg.keyboard.press('Tab');
  const t = await pg.evaluate(() => document.activeElement?.textContent?.trim()); if (!/skip/i.test(t||'')) bad('first tab stop is not skip link: '+t); await ctx.close(); }
// reduced motion: content visible, no animations
{ const ctx = await browser.newContext({ viewport:{width:1440,height:900}, reducedMotion:'reduce' }); const pg = await ctx.newPage(); await pg.goto(base+'/');
  const n = await pg.evaluate(() => document.getAnimations().filter(a => a.playState==='running' || a.timeline instanceof ScrollTimeline || a.timeline instanceof ViewTimeline).length); if (n) bad('reduced-motion still has '+n+' animations'); await ctx.close(); }
// screenshots
for (const w of [390,768,1024,1440]) { const ctx = await browser.newContext({ viewport:{width:w,height:900} }); const pg = await ctx.newPage(); await pg.goto(base+'/'); await pg.waitForLoadState('networkidle'); await pg.screenshot({ path: path.join(out, `home-${w}.png`), fullPage: true }); await ctx.close(); }
await browser.close(); srv.close(); console.log(`${pages.length} pages tested; ${fail ? fail+' FAILURES' : 'ALL PASS'}`); process.exit(fail?1:0);
