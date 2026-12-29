import type { RouteId } from '../i18n/routes.ts';

interface GuideBase {
  /** The page in src/i18n/routes.ts. Its label and blurb are `guides.<route>` in the catalogs. */
  route: RouteId;
}

/** Where the homepage and the footer file it: a how-to, the roundup, or a one-tool comparison. */
export type Guide =
  | (GuideBase & { group: 'guide' | 'roundup' })
  /** `short` is the other tool's name, for the homepage's "How it compares" links. */
  | (GuideBase & { group: 'compare'; short: string });

export const GUIDE_GROUPS = ['guide', 'roundup', 'compare'] as const;

// Single source of truth for the guide pages, used by the nav menu, the
// footer, the homepage and the RelatedGuides cross-links so the list can't drift.
export const guides: Guide[] = [
  { route: 'filmBreakdown', group: 'guide' },
  { route: 'automaticClips', group: 'guide' },
  { route: 'forCoaches', group: 'guide' },
  { route: 'scouting', group: 'guide' },
  { route: 'freeAlternative', group: 'compare', short: 'Hudl' },
  { route: 'vsInboundStudio', group: 'compare', short: 'Inbound Studio' },
  { route: 'hudlAlternatives', group: 'roundup' },
  { route: 'vsKinovea', group: 'compare', short: 'Kinovea' },
  { route: 'vsHoopsalytics', group: 'compare', short: 'Hoopsalytics' },
  { route: 'vsOnce', group: 'compare', short: 'Once Sport Analyser' },
  { route: 'shotChart', group: 'guide' },
];
