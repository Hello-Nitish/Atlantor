# Handover: how to run and edit the ATLANTOR site

Needs Node 22+. From `Website/site`:

| Task | Command |
| :--- | :--- |
| Install | `npm install` |
| Work locally | `npm run dev` |
| Full check before any release | `npm test` (build, tokens, links, accessibility) |
| Preview the built site | `npm run build:pages` then `npm run preview` |

## Common edits
- **Company facts:** edit `src/data/company.js`. Empty values show "To be added"; they never show invented data.
- **Photos:** drop a file named for its slot in `src/assets/photos/` (see README there). AVIF/WebP are generated.
- **Articles:** add a Markdown file in `src/content/insights/`. `draft: true` hides it; set `draft: false` only after claims review.
- **Colours and type:** only in `src/styles/tokens.css` (a check blocks raw colours elsewhere).
- **Logo:** swap in `src/components/BrandMark.astro` and `public/favicon.svg` (see `docs/brand-swap.md`).
- **Contact form:** set `PUBLIC_FORM_ENDPOINT` at build time; without it the form is shown disabled.
- **Analytics (optional, cookie-free Plausible):** set `PUBLIC_ANALYTICS_DOMAIN` at build time.

## Hosting
Vercel or GitHub Pages, both free: see `docs/hosting.md`. The site stays hidden from search engines until `PUBLIC_INDEXABLE=1` is set.

## Accounts you will need (create yourself; never share passwords in chat)
GitHub, Vercel (or just GitHub Pages), domain registrar, form service, optional Plausible.
