import { otherLangs, localize, type Lang } from '../i18n/routes.ts';

type Dates = { published: string; modified: string };

// First published, and last changed in substance, for every indexable English
// page. The sitemap's lastmod, the article meta tags and the Article JSON-LD all
// read this, so bump `modified` when a page's content changes.
const english: Record<string, Dates> = {
  '/': { published: '2025-09-20', modified: '2026-12-29' },
  '/film-breakdown/': { published: '2026-06-01', modified: '2026-12-28' },
  '/automatic-clips/': { published: '2026-12-28', modified: '2026-12-28' },
  '/for-coaches/': { published: '2026-06-01', modified: '2026-11-29' },
  '/scouting/': { published: '2026-06-01', modified: '2026-11-29' },
  '/free-alternative/': { published: '2026-06-01', modified: '2026-11-29' },
  '/hudl-alternatives/': { published: '2026-07-10', modified: '2026-11-29' },
  '/vs-inbound-studio/': { published: '2026-07-10', modified: '2026-11-29' },
  '/vs-kinovea/': { published: '2026-11-16', modified: '2026-11-29' },
  '/vs-hoopsalytics/': { published: '2026-11-16', modified: '2026-12-28' },
  '/vs-once/': { published: '2026-11-16', modified: '2026-12-11' },
  '/shot-chart/': { published: '2026-11-16', modified: '2026-11-29' },
  '/privacy/': { published: '2026-11-16', modified: '2026-12-11' },
};

// The day each language's pages went up. Bump a language's date when its
// catalog changes in substance; a page's modified date is the later of this
// and the English page's.
const translated: Record<Exclude<Lang, 'en'>, string> = {
  pt: '2026-12-28',
  es: '2026-12-28',
  fr: '2026-12-28',
  de: '2026-12-28',
  it: '2026-12-28',
  sl: '2026-12-28',
  sr: '2026-12-28',
  lt: '2026-12-28',
  tr: '2026-12-28',
  el: '2026-12-28',
};

const later = (a: string, b: string) => (a > b ? a : b);

/** Every indexable URL in every language. */
export const pageDates: Record<string, Dates> = { ...english };
for (const lang of otherLangs) {
  for (const [path, { modified }] of Object.entries(english)) {
    const day = translated[lang];
    pageDates[localize(path, lang)] = { published: day, modified: later(day, modified) };
  }
}
