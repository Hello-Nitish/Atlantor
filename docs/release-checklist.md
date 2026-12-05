# Release checklist (Gate 4)

Nothing below has been done yet: no domain, hosting account or deploy exists. Tick each box with evidence.

## Blocked on you (see docs/inputs-needed.md)
- [ ] Legal pages written and reviewed by the CA / lawyer (privacy, terms, disclaimer)
- [ ] Company facts entered in `src/data/company.js` (CIN, GSTIN, Udyam, address, phone, email)
- [ ] Murugesan bio and photo approved; claims in `docs/claims-log.md` signed off (Gate 3)
- [ ] Real photographs placed in `src/assets/photos/` (slot names in its README)
- [ ] Form endpoint chosen and `PUBLIC_FORM_ENDPOINT` set; a test lead received
- [ ] Domain bought and DNS pointed

## Technical (do on the release day)
- [ ] Node >= 22.23.4, upgrade Astro 6 to 7 (`npm audit` currently reports 3 issues that Astro 7 fixes); rerun `npm test`
- [ ] Set env: `SITE_URL=https://<domain>`, `PUBLIC_INDEXABLE=1`; `BASE_PATH` only for a GitHub project site (not for a custom domain)
- [ ] `npm test` passes (tokens, build, links, axe on every page at 390 and 1440, skip link, reduced motion)
- [ ] Lighthouse mobile on the live URL: performance >= 90, accessibility, best practices, SEO >= 95
- [ ] `robots.txt` on the live site says `Allow: /` and lists the sitemap; sitemap has no thank-you or 404
- [ ] Security headers present (curl -I): CSP meta in HTML, plus nosniff, referrer-policy, frame deny, HSTS from `vercel.json` or `public/_headers`
- [ ] 2FA on GitHub, hosting, domain registrar, email
- [ ] Submit sitemap in Search Console
- [ ] Safari and Firefox pass, and one real mid-range Android phone: scroll smoothness check (not yet done)
- [ ] Logo: still on hold; the text wordmark and neutral favicon are placeholders
