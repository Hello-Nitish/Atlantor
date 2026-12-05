# Hosting on free plans (GitHub Pages or Vercel)

The site is plain static files (`dist/`), no server, no JavaScript. Nothing has been deployed or pushed yet.

## Option A: GitHub Pages (free)
1. Create a **private or public** repo under the company's account (company email, 2FA on). Push this `site/` folder as the repo root.
2. Repo Settings > Pages > Source: **GitHub Actions**. The workflow `.github/workflows/pages.yml` builds and deploys on every push to `main`.
3. Project URL (`https://ACCOUNT.github.io/REPO/`): Settings > Secrets and variables > Actions > Variables: add `BASE_PATH` = `/REPO`.
   Custom domain (e.g. atlantor.in) or an `ACCOUNT.github.io` repo: leave `BASE_PATH` unset. Add `SITE_URL` = full URL for canonical links.
4. Note: GitHub Pages cannot set HTTP security headers; Cloudflare in front or Vercel can. Free private-repo Pages depends on the GitHub plan; check at set-up.

## Option B: Vercel (free Hobby plan)
1. Import the repo in Vercel. Framework: Astro (auto-detected). Build command `npm run build:pages`, output `dist`.
2. Leave `BASE_PATH` unset (Vercel serves from the root, including on the free `*.vercel.app` URL). Optionally set `SITE_URL`.
3. `vercel.json` already sets security headers and trailing slashes.
4. Hobby plan terms limit commercial use; read Vercel's current terms before launching a business site on it, or use GitHub Pages / Cloudflare Pages.

## Local commands
`npm run dev` (develop) · `npm run check` (tokens, build, links) · `BASE_PATH=/REPO npm run check` to test the GitHub project-site build.
On Windows Git Bash prefix with `MSYS_NO_PATHCONV=1` so `/REPO` is not rewritten.
