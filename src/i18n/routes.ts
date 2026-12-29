// The languages, and every page in each of them. The language switch, the
// hreflang links, the canonical URL, the sitemap and pageDates all read this,
// so a page added here gets all five. English keeps the bare URLs; every other
// language lives under /<code>/ with the same slugs.

export const langs = ["en", "pt", "es", "fr", "de", "it", "sl", "sr", "lt", "tr", "el"] as const;
export type Lang = (typeof langs)[number];

/** Every language but English: the ones src/pages/[lang]/ builds. */
export const otherLangs = langs.filter((l) => l !== "en") as Exclude<Lang, "en">[];

/** html lang and hreflang per language. */
export const htmlLang: Record<Lang, string> = {
  en: "en",
  pt: "pt-PT",
  es: "es-ES",
  fr: "fr-FR",
  de: "de-DE",
  it: "it-IT",
  sl: "sl-SI",
  sr: "sr-Latn",
  lt: "lt-LT",
  tr: "tr-TR",
  el: "el-GR",
};

export const ogLocale: Record<Lang, string> = {
  en: "en_US",
  pt: "pt_PT",
  es: "es_ES",
  fr: "fr_FR",
  de: "de_DE",
  it: "it_IT",
  sl: "sl_SI",
  sr: "sr_RS",
  lt: "lt_LT",
  tr: "tr_TR",
  el: "el_GR",
};

export const routes = {
  home: { path: "/", indexed: true },
  filmBreakdown: { path: "/film-breakdown/", indexed: true },
  forCoaches: { path: "/for-coaches/", indexed: true },
  scouting: { path: "/scouting/", indexed: true },
  freeAlternative: { path: "/free-alternative/", indexed: true },
  vsInboundStudio: { path: "/vs-inbound-studio/", indexed: true },
  hudlAlternatives: { path: "/hudl-alternatives/", indexed: true },
  vsKinovea: { path: "/vs-kinovea/", indexed: true },
  vsHoopsalytics: { path: "/vs-hoopsalytics/", indexed: true },
  vsOnce: { path: "/vs-once/", indexed: true },
  shotChart: { path: "/shot-chart/", indexed: true },
  automaticClips: { path: "/automatic-clips/", indexed: true },
  privacy: { path: "/privacy/", indexed: true },
  notFound: { path: "/404/", indexed: false },
} as const;

export type RouteId = keyof typeof routes;

/** An English path in a language: "/scouting/" becomes "/es/scouting/". Keeps any #hash. */
export const localize = (enPath: string, lang: Lang): string => (lang === "en" ? enPath : `/${lang}${enPath}`);

/** The same page's path in a language. */
export const path = (id: RouteId, lang: Lang): string => localize(routes[id].path, lang);

/** For src/pages/[lang]/*.astro. */
export const langPaths = () => otherLangs.map((lang) => ({ params: { lang } }));
