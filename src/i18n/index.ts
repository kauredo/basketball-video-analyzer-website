import en from "./en.json";
import pt from "./pt.json";
import es from "./es.json";
import fr from "./fr.json";
import de from "./de.json";
import it from "./it.json";
import sl from "./sl.json";
import sr from "./sr.json";
import lt from "./lt.json";
import tr from "./tr.json";
import el from "./el.json";
import { langs, path, htmlLang, type Lang, type RouteId } from "./routes.ts";
import { guides } from "../data/guides.ts";

export type Strings = typeof en;
const strings: Record<Lang, Strings> = { en, pt, es, fr, de, it, sl, sr, lt, tr, el };

export const t = (lang: Lang): Strings => strings[lang];

/** Fills `{name}` placeholders. An unknown name stays as written. */
export const fill = (s: string, values: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (_, k) => (k in values ? String(values[k]) : `{${k}}`));

/**
 * The text before and after one `{name}` placeholder, for a sentence that wraps
 * markup (a link, a key cap) around a word: `{before}<a>…</a>{after}`. The
 * translator moves the placeholder; the markup follows it.
 */
export const split = (s: string, name: string): [string, string] => {
  const at = s.indexOf(`{${name}}`);
  return at < 0 ? [s, ""] : [s.slice(0, at), s.slice(at + name.length + 2)];
};

/**
 * The same page in every language, each named in its own language, for the
 * header menu and the footer. A missing page has no twin, so it offers the
 * home pages.
 */
export const langLinks = (lang: Lang, route: RouteId) => {
  const target: RouteId = route === "notFound" ? "home" : route;
  return langs.map((code) => ({
    code,
    href: path(target, code),
    hreflang: htmlLang[code],
    name: strings[code].lang.name,
    short: strings[code].lang.short,
    current: code === lang,
  }));
};

/** The guide pages in one language, with their links and labels. */
export const guideLinks = (lang: Lang) =>
  guides.map((g) => ({ ...g, href: path(g.route, lang), ...strings[lang].guides[g.route as keyof Strings["guides"]] }));
