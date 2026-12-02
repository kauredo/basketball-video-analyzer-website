// First published, and last changed in substance, for every indexable page.
// The sitemap's lastmod, the article meta tags and the Article JSON-LD all read
// this, so bump `modified` when a page's content changes.
export const pageDates: Record<string, { published: string; modified: string }> = {
  '/': { published: '2025-09-20', modified: '2026-12-02' },
  '/film-breakdown/': { published: '2026-06-01', modified: '2026-12-02' },
  '/for-coaches/': { published: '2026-06-01', modified: '2026-11-29' },
  '/scouting/': { published: '2026-06-01', modified: '2026-11-29' },
  '/free-alternative/': { published: '2026-06-01', modified: '2026-11-29' },
  '/hudl-alternatives/': { published: '2026-07-10', modified: '2026-11-29' },
  '/vs-inbound-studio/': { published: '2026-07-10', modified: '2026-11-29' },
  '/vs-kinovea/': { published: '2026-11-16', modified: '2026-11-29' },
  '/vs-hoopsalytics/': { published: '2026-11-16', modified: '2026-11-29' },
  '/vs-once/': { published: '2026-11-16', modified: '2026-11-29' },
  '/shot-chart/': { published: '2026-11-16', modified: '2026-11-29' },
  '/privacy/': { published: '2026-11-16', modified: '2026-11-28' },
};
