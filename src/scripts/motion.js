// ATLANTOR motion engine. One rAF loop, CSS does the drawing through custom properties.
//   data-split      words rise out of a mask on load/enter
//   data-scrub      words go blur->sharp as you scroll through
//   data-progress   sets --p (0..1) on the element: "view" | "read" | "pin"
//   data-parallax   translateY by speed * distance from viewport centre
//   data-magnet     button follows the pointer slightly
//   .rv             fade-and-rise on enter (added automatically to section children)
import Lenis from 'lenis';

const root = document.documentElement;
if (root.classList.contains('motion')) init();

function init() {
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const coarse = matchMedia('(pointer: coarse)').matches;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* smooth scroll */
  const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.95, anchors: true });
  let scrollY = 0;
  lenis.on('scroll', (e) => { scrollY = e.scroll; });

  /* split text into words (keeps <em> accents) */
  function split(el, cls) {
    let i = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((t) => {
            if (!t) return;
            if (/^\s+$/.test(t)) { frag.append(' '); return; }
            const w = document.createElement('span'); w.className = cls;
            if (cls === 'w') { const inner = document.createElement('span'); inner.className = 'wi'; inner.textContent = t; w.append(inner); w.style.setProperty('--i', i++); }
            else { w.textContent = t; w.style.setProperty('--i', i++); }
            frag.append(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(el); el.style.setProperty('--n', i);
  }
  $$('[data-split]').forEach((el) => split(el, 'w'));
  $$('[data-scrub]').forEach((el) => split(el, 'sw'));

  /* card grids: each card enters on its own, staggered (not the grid as one block) */
  $$('main .grid').forEach((g) => { [...g.children].filter((c) => c.matches('.card, .panel')).forEach((c, i) => { c.classList.add('rv-card'); c.style.setProperty('--i', i); }); });

  /* auto reveal for section content */
  $$('main .section > .container > *, main .page-hero .container > *:not(h1), main .section.dark .container > *').forEach((el, k) => {
    if (el.closest('.route-stage, .stack-track, [data-no-rv]') || el.matches('.grid') && el.querySelector(':scope > .rv-card')) return;
    el.classList.add('rv');
  });
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  $$('.rv, .rv-card, [data-split], [data-r]').forEach((el) => io.observe(el));

  /* hero entrance once fonts are ready */
  const go = () => requestAnimationFrame(() => root.classList.add('ready'));
  (document.fonts?.ready ?? Promise.resolve()).then(go);
  setTimeout(go, 1200);

  /* measurements */
  const prog = $$('[data-progress]').map((el) => ({ el, mode: el.dataset.progress, words: $$('.sw', el) }));
  const par = $$('[data-parallax]').map((el) => ({ el, s: parseFloat(el.dataset.parallax) || 0.1 }));
  let vh = innerHeight; const geo = new Map();
  function measure() {
    vh = innerHeight; const y = scrollY || pageYOffset;
    [...prog, ...par].forEach(({ el }) => { const r = el.getBoundingClientRect(); geo.set(el, { top: r.top + y, h: r.height }); });
  }
  addEventListener('resize', measure); addEventListener('load', measure); setTimeout(measure, 400);

  /* route (pinned scrollytelling) */
  const route = $$('.route-stage')[0];
  let routeAPI = null;
  if (route) {
    const path = route.querySelector('.route-path'); const dot = route.querySelector('.route-dot');
    const nodes = $$('.route-node', route); const steps = $$('.route-step', route);
    const len = path.getTotalLength();
    nodes.forEach((g, i) => {
      const p = path.getPointAtLength((i / (nodes.length - 1)) * len);
      g.setAttribute('transform', `translate(${p.x} ${p.y})`);
      g.querySelector('text').setAttribute('text-anchor', p.x > 330 ? 'end' : 'start');
      g.querySelector('text').setAttribute('x', p.x > 330 ? -20 : 20); g.querySelector('text').setAttribute('y', -16);
    });
    routeAPI = (p) => {
      const a = Math.min(steps.length - 1, Math.floor(p * steps.length * 0.999));
      steps.forEach((s, i) => s.classList.toggle('on', i === a));
      nodes.forEach((n, i) => n.classList.toggle('on', i <= a));
      route.style.setProperty('--a', a);
      const pt = path.getPointAtLength(p * len); dot.setAttribute('cx', pt.x); dot.setAttribute('cy', pt.y);
    };
  }

  /* hero: pointer tilt + glow */
  const hero = $$('[data-hero]')[0]; let tx = 0, ty = 0, cx = 0, cy = 0;
  if (hero && !coarse) addEventListener('pointermove', (e) => { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; });

  /* 2.5D hero (Three.js, loaded lazily, desktop pointer devices only) */
  const gl = $$('[data-hero-gl]')[0]; const glHost = gl?.closest('section');
  if (glHost && !coarse && innerWidth >= 900) {
    const run = () => import('./hero3d.js').then((m) => m.mountHero3d(glHost, gl, JSON.parse(gl.dataset.layers))).catch(() => {});
    (window.requestIdleCallback ?? ((f) => setTimeout(f, 300)))(run);
  }

  /* magnetic buttons */
  if (!coarse) $$('[data-magnet]').forEach((b) => {
    b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); b.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.25}px ${(e.clientY - r.top - r.height / 2) * 0.35}px`; });
    b.addEventListener('pointerleave', () => { b.style.translate = ''; });
  });

  /* header: hide on scroll down, show up; pill darkens after hero */
  const header = $$('.site-header')[0]; let lastY = 0;
  const bar = $$('.progress-bar')[0];

  /* ash particles */
  const cv = $$('.ash')[0]; let ash = null;
  if (cv) {
    const ctx = cv.getContext('2d'); let W = 0, H = 0, dots = [], vis = true;
    const cs = getComputedStyle(root);
    const cols = [cs.getPropertyValue('--on-dark-subtle').trim(), cs.getPropertyValue('--ash-400').trim(), cs.getPropertyValue('--amber-500').trim()];
    const size = () => { const r = cv.getBoundingClientRect(); const d = Math.min(devicePixelRatio, 2); W = cv.width = r.width * d; H = cv.height = r.height * d; ctx.scale(1, 1); dots = Array.from({ length: coarse ? 28 : 70 }, () => ({ x: Math.random() * W, y: Math.random() * H, r: (Math.random() * 1.6 + 0.4) * d, v: (Math.random() * 0.25 + 0.08) * d, a: Math.random() * 0.5 + 0.15, c: Math.random() < 0.08 ? 2 : Math.random() < 0.5 ? 0 : 1, ph: Math.random() * 6.28 })); };
    size(); addEventListener('resize', size);
    new IntersectionObserver(([e]) => { vis = e.isIntersecting; }).observe(cv);
    ash = (t) => {
      if (!vis) return; ctx.clearRect(0, 0, W, H);
      for (const d of dots) {
        d.y -= d.v; d.x += Math.sin(t / 2200 + d.ph) * 0.18 * d.r; if (d.y < -8) { d.y = H + 8; d.x = Math.random() * W; }
        ctx.globalAlpha = d.a * (0.6 + 0.4 * Math.sin(t / 900 + d.ph)); ctx.fillStyle = cols[d.c]; ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, 6.283); ctx.fill();
      }
    };
  }

  /* main loop */
  function frame(t) {
    lenis.raf(t);
    const y = scrollY; const dy = y - lastY;
    for (const { el, mode, words } of prog) {
      const g = geo.get(el); if (!g) continue; let p;
      if (mode === 'pin') p = clamp((y - g.top) / Math.max(1, g.h - vh));
      else if (mode === 'read') p = clamp((vh * 0.9 - (g.top - y)) / (vh * 0.45 + g.h));
      else p = clamp((vh - (g.top - y)) / (vh + g.h));
      if (words.length) {
        const q = Math.round(p * 200);
        if (el._q !== q) { el._q = q; const n = words.length;
          words.forEach((w, i) => { const k = clamp((p * (n + 6) - i) / 5); w.style.opacity = (0.14 + 0.86 * k).toFixed(3); w.style.filter = k < 0.995 ? `blur(${((1 - k) * 9).toFixed(1)}px)` : 'none'; }); }
        continue;
      }
      if (el._p !== p) { el._p = p; el.style.setProperty('--p', p.toFixed(4)); if (routeAPI && el.classList.contains('route')) routeAPI(p); }
    }
    for (const { el, s } of par) { const g = geo.get(el); if (!g) continue; const c = g.top + g.h / 2 - y - vh / 2; if (c > -vh * 1.5 && c < vh * 1.5) el.style.transform = `translate3d(0,${(-c * s).toFixed(1)}px,0)`; }
    if (hero && y < vh * 1.2) {
      cx = lerp(cx, tx, 0.06); cy = lerp(cy, ty, 0.06);
      const key = `${cx.toFixed(3)}|${cy.toFixed(3)}|${clamp(y / vh).toFixed(3)}`;
      if (key !== hero._k) { hero._k = key; hero.style.setProperty('--rx', cx.toFixed(3)); hero.style.setProperty('--ry', cy.toFixed(3)); hero.style.setProperty('--hp', clamp(y / vh).toFixed(3)); }
    }
    if (header) { header.classList.toggle('away', y > 240 && dy > 2); if (dy < -2 || y < 240) header.classList.remove('away'); header.classList.toggle('solid', y > 40); }
    if (bar) bar.style.transform = `scaleX(${clamp(y / Math.max(1, document.documentElement.scrollHeight - vh)).toFixed(4)})`;
    lastY = y; ash?.(t); requestAnimationFrame(frame);
  }
  measure(); requestAnimationFrame(frame);
}
