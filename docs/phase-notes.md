# Phase notes

## Phase 0 and 1 (2026-12-05)
- Scaffolded with Astro. **Pinned to Astro 6**: Astro 7 needs Node >=22.23.4 and this machine has 22.23.1.
- `npm audit` reports 3 issues (1 critical in astro <=7.4.6, esbuild dev-server file read on Windows, sharp/libvips). All are fixed by Astro 7. **Release-gate item:** upgrade Node to >=22.23.4, then Astro to 7, re-run audit before Gate 4. The site is static; the dev server and image processing run only on the build machine.
- Design tokens in `src/styles/tokens.css`; `npm run check:tokens` fails on any raw hex outside it.
- Evidence: `docs/test-evidence/styleguide-1440x1400.png`; mobile (390 px) verified in the browser pane: no horizontal overflow, popover menu opens.

## Phase 2 (2026-12-05)
- 17 static pages built; no motion (Phase 3). Photos are honest placeholders ("Photograph to come"); no stock photo shown until real or licensed images exist.
- Contact form is disabled until `PUBLIC_FORM_ENDPOINT` is set (Phase 5). No data is sent anywhere.
- Evidence: build exit 0; `check:tokens` OK; `check:links` OK (17 pages); overflow and single-h1 check across 16 pages at 390/768/1024/1440 (browser pane); `docs/test-evidence/home-1440.png`.
- Not yet done: axe/keyboard/screen-reader pass, Lighthouse, real copy and photos, mobile call/WhatsApp bar (needs real numbers; CSS exists, unused).

## Phase 3 (2026-12-05)
- Host-agnostic build: `BASE_PATH`/`SITE_URL` env, `scripts/apply-base.mjs` prefixes root-relative links for GitHub project sites; `.github/workflows/pages.yml`; `vercel.json`; `docs/hosting.md`. Verified with and without BASE_PATH (link check OK both ways).
- Motion in `src/styles/motion.css`: M1 hero depth, M2 entrance, M3 section rise, M4 second sector panel offset, M5 pinned steps (>=1024 px), M7 card lift and photo zoom. M6 deferred (needs a real photo). Pure CSS, zero JS, `@supports` + `prefers-reduced-motion: no-preference`.
- Evidence: browser-pane checks (M1 photo +31 px / strata -31 px at 500 px scroll; M5 focus opacity 1.0 on the step in view; sticky head), mobile 390 px: M1/M4/M5 off, no overflow; reduced-motion screenshot `docs/test-evidence/home-reduced-motion-1440.png`.
- Size: home HTML 8 KB, CSS 16 KB, JS 0 B (only the Latin font subsets are fetched).
- Not yet done: 60 fps trace on a real mid-range Android, Safari/Firefox check (fallback is the static page), axe/keyboard/screen-reader pass.

## Phase 4 (2026-12-05), started
- `src/data/company.js` is the one place for registration numbers, address, phone, WhatsApp, email and reply time; every page shows "to be added" until set. The mobile Call/WhatsApp bar and thank-you WhatsApp button appear only when numbers exist.
- Photo slots: drop `hero.jpg` etc. into `src/assets/photos/`; AVIF/WebP generated automatically (tested with a throwaway image, then removed).
- Insights: content collection + article template (reviewed date, sources, disclaimer). Two draft articles; drafts are excluded from the public build and shown only with `PUBLIC_INCLUDE_DRAFTS=1`.
- `npm run copy-deck` writes `docs/copy-deck.md` (19 pages, about 2,400 words) for the claims review.
- Blocked on your inputs (docs/inputs-needed.md). Gate 3 cannot pass until the claims are signed.

## Phase 5: SEO, security, tests (done)
- Meta/OG/canonical, Organization and Article JSON-LD, sitemap (only when `SITE_URL` set), robots.txt (blocks everything until `PUBLIC_INDEXABLE=1`), noindex on thank-you, 404 and draft articles, favicon and 1200x630 OG image (placeholders, no logo).
- CSP via meta, plus header files for Vercel (`vercel.json`) and Cloudflare/Netlify (`public/_headers`). GitHub Pages cannot set headers; the meta CSP still applies.
- `npm test`: axe (WCAG 2.2 AA) on 15 pages at 390 and 1440 px, one h1 per page, no horizontal overflow, no console errors, skip link first, reduced motion has zero animations; screenshots in `docs/test-evidence/`. Axe runs in reduced-motion mode because it samples mid-animation frames.
- Fixes found by tests: footer credential text contrast, dimmed pinned steps raised from 30% to 62% opacity, brand link accessible name.
- Lighthouse mobile (local server, throttled): indexable build 99 / 100 / 100 / 100, LCP 1.4 s, CLS 0.003. Default build scores SEO 63 on purpose (noindex). Remaining notes are server cache/latency settings that depend on the host.
- Not done: real-device 60 fps trace, Safari/Firefox, Astro 7 upgrade (needs Node 22.23.4).

## Redesign (Dec 2026): cinematic motion pass
Reference studied: aerukart.com (public pages only; patterns, not code/copy/images). Added Lenis smooth scroll + one rAF engine (`src/scripts/motion.js`), floating glass nav, dark hero with ash particles and 3D strata slabs, marquee, blur-scrub statement, stacking sector panels, pinned route scrollytelling, dark inner-page heroes, cross-page view transitions. Reduced motion / no JS = static visible page. Replaces the earlier CSS-only motion layer. `npm test` passes (axe 15 pages x 2 widths).

## Animation craft pass (Designer: review/animate standards)
Audit against the ten standards: strong ease-out token, hover motion gated to real hover devices, press feedback, popover menu scales from its trigger (12ms in/out budget 200/120ms, @starting-style), staggered card grids, header and hero entrances, underline-draw links, field focus ring, reduced motion keeps instant state changes. Scroll scrub now writes straight to the words instead of cascading a parent variable.

## 2.5D hero (Three.js, Designer threejs-parallax)
Hero photo = three stacked planes (full picture + two feathered-alpha copies) moved by pointer and scroll at different rates. `src/scripts/hero3d.js`, lazy-loaded only on desktop pointer devices with WebGL and motion allowed (three.js ~ separate chunk, not in the main bundle); everything else shows the static image with a CSS drift. True cut-out layers (separate PNGs of the truck, trees, sky) would give stronger depth: ask the designer/photographer for them or mask with PhotoCraft. Sector card for fly ash uses the silo image (cropped above third-party signage).

## Parallax photo heroes on inner pages
`PageHero photo="plant|yard"` adds the same 3-layer Three.js hero (static image + CSS drift fallback). Used on About, How we work, Fly ash (plant) and Sectors, Who we serve, Contact (yard). Deliberately NOT used on Stones, Projects, Insights, Trust Centre or legal pages: no matching real imagery yet, and a fly-ash photo there would mislead. Crops avoid the third-party signage in the silo image.

## Parallax v2
Four layers per picture (base + three feathered bands), dolly zoom on scroll (near layers grow faster), idle sway, two depths of drifting dust, stronger pointer travel. Sets: hero, yard, plant, weigh in `public/img/page/`; regenerate with the same band recipe when real photos arrive (true cut-outs would replace the bands).

## Illustrated paper trail
`DocStack.astro` on How we work: five sheets (one per step) fan out as you scroll. Placeholder lines only, no invented figures, names or third-party marks; replaces the unusable documents photo.

## Lighthouse after redesign (mobile, local server, indexable build)
Home 100/100/100/100 (LCP 1.2 s). About 99/100/100/100, How we work 99/100/100/100, Sectors 99/100/100/100 (LCP 2.3 s), Contact 99/100/100/100 (LCP 2.3 s). Fixes: marquee contrast (track background), card link names, lighter hero base images. Remaining notes are host cache headers. Evidence JSON in docs/test-evidence/lh-*.json.

## Open checks run (2026-12-05)
- Microsoft Edge (Chromium): full e2e suite, 15 pages x 390/1440, all pass.
- JavaScript off: zero hidden elements on home, How we work, About.
- Scroll frame pacing, home page, Chrome desktop with software GL: median 8.3 ms, p95 9.1 ms, 2 of 425 frames over 50 ms.
- npm audit: 3 issues (sharp, esbuild via Astro 6; build-time only, nothing ships to visitors). Fix = Astro 7, needs Node >= 22.23.4 (machine has 22.23.1).
- NOT done: Firefox and Safari (WebKit) engines, real phone trace, Astro 7 upgrade.
