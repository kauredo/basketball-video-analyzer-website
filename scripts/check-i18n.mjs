// Checks the built site's language wiring and FAQ structured data. Run after `npm run build`:
//   node scripts/check-i18n.mjs
// Every page needs <html lang>, one canonical, an hreflang link for each of the
// eleven languages plus x-default, and (outside English) links that stay in its
// own language. Every FAQPage question and answer must also be on the page.
// Astro's redirect pages (/download/, /pricing/) are skipped.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { langs, htmlLang } from "../src/i18n/routes.ts";

const dist = new URL("../dist/", import.meta.url).pathname;
const walk = (dir) =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : p.endsWith(".html") ? [p] : [];
  });

// Paths that are the same file in every language.
const shared = /^\/(_astro|images|brand|favicon|icon|apple-touch-icon|site\.webmanifest)/;
const entities = { amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'" };
const visible = (html) =>
  html
    .replace(/<(script|style)[\s\S]*?<\/\1>/g, "")
    .replace(/<[^>]*>/g, "")
    .replace(/&(amp|lt|gt|quot|#39);/g, (_, e) => entities[e]);
const problems = [];
let pages = 0;

for (const file of walk(dist)) {
  const html = readFileSync(file, "utf8");
  if (/<meta http-equiv="refresh"/.test(html)) continue;
  pages++;
  const page = "/" + relative(dist, file);
  const code = langs.find((l) => l !== "en" && page.startsWith(`/${l}/`)) ?? "en";
  const fail = (msg) => problems.push(`${page}: ${msg}`);

  const lang = html.match(/<html[^>]*\slang="([^"]+)"/)?.[1];
  if (lang !== htmlLang[code]) fail(`html lang is ${lang}, expected ${htmlLang[code]}`);
  if (/<meta name="robots" content="noindex/.test(html)) {
    if (/<link rel="(canonical|alternate)"/.test(html)) fail("a noindex page has a canonical or hreflang link");
    continue;
  }

  const text = visible(html);
  for (const [, json] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    const data = JSON.parse(json);
    for (const node of data["@graph"] ?? [data]) {
      if (node["@type"] !== "FAQPage") continue;
      for (const { name, acceptedAnswer } of node.mainEntity) {
        for (const s of [name, acceptedAnswer.text]) {
          if (!text.includes(s)) fail(`FAQ text not on the page: ${s.slice(0, 60)}`);
        }
      }
    }
  }

  const canonicals = html.match(/<link rel="canonical"[^>]*>/g) ?? [];
  if (canonicals.length !== 1) fail(`${canonicals.length} canonical links`);

  const hreflangs = [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)];
  const seen = new Set(hreflangs.map((m) => m[1]));
  for (const want of [...langs.map((l) => htmlLang[l]), "x-default"]) {
    if (!seen.has(want)) fail(`no hreflang="${want}"`);
  }
  const self = hreflangs.find((m) => m[1] === htmlLang[code])?.[2];
  const canonical = canonicals[0]?.match(/href="([^"]+)"/)?.[1];
  if (self && canonical && self !== canonical) fail(`canonical ${canonical} is not its own hreflang ${self}`);

  if (code !== "en") {
    // Language links name their target language; everything else stays local.
    for (const [, attrs] of html.matchAll(/<a\s([^>]*)>/g)) {
      const href = attrs.match(/href="([^"]*)"/)?.[1];
      if (!href?.startsWith("/") || /\shreflang=/.test(attrs) || shared.test(href)) continue;
      if (!href.startsWith(`/${code}/`)) fail(`links to ${href}`);
    }
  }
}

if (problems.length) {
  console.error(problems.join("\n"));
  console.error(`\n${problems.length} problems in ${pages} pages`);
  process.exit(1);
}
console.log(`${pages} pages: html lang, canonical, ${langs.length} hreflang + x-default, local links, FAQ text`);
