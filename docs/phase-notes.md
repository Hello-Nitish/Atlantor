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
