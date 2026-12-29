# Basketball Video Analyzer website

Astro 7 static site for the free desktop app. The app lives in `../app` (its own repo, with most plans in `app/plans/`); the feedback worker in `../worker`.

- `npm run build` is the only gate. Check `dist/` with grep for anything SEO-shaped (canonical, JSON-LD, sitemap). `src/utils/assets.test.ts`, `src/utils/platform.test.ts`, `src/data/pageDates.test.ts`, `src/data/guides.test.ts`, `src/i18n/catalogs.test.ts` and `src/utils/gtag.test.ts` run with `node --experimental-strip-types --test`; after a build, `node scripts/check-i18n.mjs` checks hreflang, canonicals, language-local links and that every FAQ sent as structured data is on the page. Bump a page's `modified` in `src/data/pageDates.ts` when its content changes.
- Every URL ends in a slash (`trailingSlash: "always"`, plan 001). Internal links and JSON-LD URLs use the slash form.
- 11 languages (README, Languages). Copy lives in `src/i18n/<code>.json`, never inline in a view; every catalog keeps en.json's keys and `{placeholders}`. `src/i18n/routes.ts` is the one list of pages, and each page is a view in `src/views/` rendered by `src/pages/<slug>.astro` and `src/pages/[lang]/<slug>.astro`. Internal links go through `path()` or `localize()` so they stay in the page's language.
- `src/data/guides.ts` is the one list of guide pages. Add a page there, in `routes.ts` and in `public/llms.txt`.
- `middleware.ts` (Vercel Routing Middleware) posts one record per real page load (domain, path, and an AI assistant's host when it referred the visit, or the fetcher's name when an AI assistant's bot opened the page) to the owner's analytics hub. It needs `PAGE_BEACON_URL` and `AI_BEACON_SECRET` on the Vercel project and does nothing without them. The privacy page's `site.count` paragraph describes it; change both together.
- A tagged app release pings the Vercel deploy hook, which rebuilds the site with the new version. A push to `main` deploys too.
- `docs/design-system.md` says who the site is for; `docs/DESIGN.md` holds the tokens (Scorebook: paper and ink, rust on paper and orange on ink, 1px rules). Match them.
- Copy is read by coaches and by answer engines. Plain sentences, no em dashes, no invented numbers or competitor prices without a source and a date.
- Conventional commits, squash-merged PRs. Screenshots for PRs go on the `pr-assets` branch; never delete it.
- Audit, Nov 2026: `docs/audit-2026-11.md` lists open work, won't-do decisions and competitors; open work has plans in `plans/` (most live in the app repo).
