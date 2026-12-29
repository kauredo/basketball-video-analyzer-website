# Basketball Video Analyzer website

The marketing site for [Basketball Video Analyzer](https://github.com/kauredo/basketball-video-analyzer), a free desktop app for cutting and tagging basketball game film. Live at https://basketballvideoanalyzer.com.

Astro 7, static output, Tailwind 3 through PostCSS, deployed on Vercel. One React island: the download button.

## Run it

Needs Node 24.

```sh
npm install
npm run dev       # http://localhost:4321
npm run build     # the only gate; there is no lint or typecheck script
npm run preview
```

Six small test files cover the release-asset parser, platform detection, the page-date table, the guide list, the language catalogs and the analytics snippet: `node --experimental-strip-types --test src/utils/assets.test.ts src/utils/platform.test.ts src/data/pageDates.test.ts src/data/guides.test.ts src/i18n/catalogs.test.ts src/utils/gtag.test.ts`.

After a build, `node scripts/check-i18n.mjs` checks every page in `dist/` for its `<html lang>`, one canonical, hreflang links for all eleven languages plus x-default, and links that stay in the page's language.

## Languages

The site is in 11 languages. English keeps the bare URLs; Portuguese, Spanish, French, German, Italian, Slovenian, Serbian (Latin), Lithuanian, Turkish and Greek live under `/pt/`, `/es/` and so on, with the same slugs.

- `src/i18n/en.json` holds every visible string, nested by page or component. Each other language has its own `<code>.json` with exactly the same keys and `{placeholders}`; `src/i18n/catalogs.test.ts` fails when one drifts. A sentence with a link inside it is one string with a `{link}` placeholder, and the link text is a key of its own.
- `src/i18n/routes.ts` is the one list of languages and pages. The language menu, hreflang, the canonical URL, the sitemap alternates and `pageDates` read it.
- Each page is written once, in `src/views/`, with a `lang` prop. `src/pages/<slug>.astro` renders it in English and `src/pages/[lang]/<slug>.astro` renders the other ten.
- A new page needs a route in `routes.ts`, a view, both page files, its strings in every catalog, its dates in `src/data/pageDates.ts`, and a line in `public/llms.txt`.

## How the download button works

At build time `src/utils/github.ts` reads the latest release of the app repo from the GitHub API, and `src/utils/assets.ts` sorts its files into one download per platform. If the API call fails, `src/utils/fallback.ts` links to the releases page instead. The site only learns about a new release when it is rebuilt, so the app's `release.yml` calls a Vercel deploy hook after every tagged release (`scripts/setup-deploy-hook.sh` in the app repo sets it up).

## Environment

| Variable | Needed for |
|---|---|
| `GITHUB_TOKEN` | Optional. Raises the GitHub API rate limit during the build. |
| `PUBLIC_GA_MEASUREMENT_ID` | Google Analytics. Left unset, no analytics script loads. |

## Layout

- `src/views/`: the home page plus eleven guide pages (Hudl alternatives, film breakdown, scouting, and so on), the privacy page and the 404, each written once. `src/pages/` holds the thin files that render them per language. `src/data/guides.ts` is the one list of guides; the nav menu, the homepage, the footer and the related-guides block read it.
- `src/layouts/BaseLayout.astro`: meta tags, JSON-LD, analytics.
- `public/llms.txt`: the summary answer engines read.
- `docs/DESIGN.md` and `docs/design-system.md`: the visual system the site shares with the app.
- `plans/`: SEO plans for this repo. Most plans for the product live in the app repo's `plans/`.

## License

Copyright (c) 2026 Vasco Kaufmann. The code (`src/` logic and markup, `scripts/`, the config files) is under the MIT License. The site's text, screenshots, images, name, logo and icons are all rights reserved. The fonts (DM Sans, Space Grotesk, IBM Plex Mono) keep their SIL Open Font License, and the game footage in the screenshots and on the homepage belongs to whoever recorded it. [LICENSE](LICENSE) has the exact terms. The app itself is a separate repo under the AGPL-3.0-or-later licence.
