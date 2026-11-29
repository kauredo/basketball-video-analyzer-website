interface GuideBase {
  href: string;
  label: string;
  /** One line, condensed from that page's own lede and headings. */
  blurb: string;
}

/** Where the homepage and the footer file it: a how-to, the roundup, or a one-tool comparison. */
export type Guide =
  | (GuideBase & { group: 'guide' | 'roundup' })
  /** `short` is the other tool's name, for the homepage's "How it compares" links. */
  | (GuideBase & { group: 'compare'; short: string });

export const GUIDE_GROUPS = ['guide', 'roundup', 'compare'] as const;

// Single source of truth for the guide pages, used by both the Footer nav and
// the RelatedGuides cross-links so labels and the list can't drift.
export const guides: Guide[] = [
  { href: '/film-breakdown/', label: 'How to break down game film', blurb: 'Three passes through a game: load it, mark the plays, export the folders.', group: 'guide' },
  { href: '/for-coaches/', label: 'Film review for coaches', blurb: 'A weekly rhythm that fits in one sitting.', group: 'guide' },
  { href: '/scouting/', label: 'Scouting opponents from film', blurb: "Read a team's tendencies off their own tape, across more than one game.", group: 'guide' },
  { href: '/free-alternative/', label: 'A free alternative to Hudl', blurb: "What Hudl does that this doesn't, and what this does.", group: 'compare', short: 'Hudl' },
  { href: '/vs-inbound-studio/', label: 'Compared with Inbound Studio', blurb: 'The closest comparison here. Both run locally; one is €14.99 a month.', group: 'compare', short: 'Inbound Studio' },
  { href: '/hudl-alternatives/', label: 'Hudl alternatives for basketball', blurb: 'Five tools compared, including doing it by hand in VLC.', group: 'roundup' },
  { href: '/vs-kinovea/', label: 'Compared with Kinovea', blurb: "Both free. Kinovea measures one movement on Windows; this cuts and tags whole games.", group: 'compare', short: 'Kinovea' },
  { href: '/vs-hoopsalytics/', label: 'Compared with Hoopsalytics', blurb: "Hoopsalytics tags your uploaded games for a quoted price; this is free and stays on your computer.", group: 'compare', short: 'Hoopsalytics' },
  { href: '/vs-once/', label: 'Compared with Once Sport Analyser', blurb: "Once adds live tagging and tracking for €12 to €72 a month; this does the after-game breakdown free.", group: 'compare', short: 'Once Sport Analyser' },
  { href: '/shot-chart/', label: 'Shot charts from game film', blurb: "Click each shot's spot as you clip it, then filter the chart by player, quarter or play.", group: 'guide' },
];
