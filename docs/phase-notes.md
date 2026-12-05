# Phase notes

## Phase 0 and 1 (2026-12-05)
- Scaffolded with Astro. **Pinned to Astro 6**: Astro 7 needs Node >=22.23.4 and this machine has 22.23.1.
- `npm audit` reports 3 issues (1 critical in astro <=7.4.6, esbuild dev-server file read on Windows, sharp/libvips). All are fixed by Astro 7. **Release-gate item:** upgrade Node to >=22.23.4, then Astro to 7, re-run audit before Gate 4. The site is static; the dev server and image processing run only on the build machine.
- Design tokens in `src/styles/tokens.css`; `npm run check:tokens` fails on any raw hex outside it.
- Evidence: `docs/test-evidence/styleguide-1440x1400.png`; mobile (390 px) verified in the browser pane: no horizontal overflow, popover menu opens.
