# Brand swap (logo is ON HOLD)

Placeholder: a text wordmark "ATLANTOR" (Archivo 700, tracking .14em) from `src/components/BrandMark.astro`, plus the ATLR chip (`.atlr`) in the footer.

When the logo hold is lifted:
1. Put the approved files in `public/brand/` (colour, one-colour, reversed, small-size SVG; favicon source).
2. Replace the text span in `BrandMark.astro` with the SVG, keep the `aria-label`.
3. Replace `public/favicon.svg`; regenerate the Open Graph image.
4. Re-run visual tests at 390/768/1024/1440. No page copy changes.
