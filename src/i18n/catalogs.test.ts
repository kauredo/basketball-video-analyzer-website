import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { langs } from "./routes.ts";

type Json = string | number | boolean | null | Json[] | { [k: string]: Json };

const load = (lang: string): Json => JSON.parse(readFileSync(new URL(`./${lang}.json`, import.meta.url), "utf8"));

/** Every leaf by its dotted path; array items by index, so a list keeps its length. */
const leaves = (value: Json, prefix = "", out = new Map<string, Json>()) => {
  if (value !== null && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) leaves(v, prefix ? `${prefix}.${k}` : k, out);
  } else out.set(prefix, value);
  return out;
};

// In order: a view that wraps markup around two placeholders splits the string
// at the first, then the second, so a swapped pair would lose a link.
const placeholders = (s: Json) => (typeof s === "string" ? (s.match(/\{\w+\}/g) ?? []) : []);

const en = leaves(load("en"));

for (const lang of langs) {
  const catalog = leaves(load(lang));

  test(`${lang}.json has exactly en.json's keys`, () => {
    const missing = [...en.keys()].filter((k) => !catalog.has(k));
    const extra = [...catalog.keys()].filter((k) => !en.has(k));
    assert.deepEqual({ missing, extra }, { missing: [], extra: [] });
  });

  test(`${lang}.json keeps en.json's {placeholders}, in the same order`, () => {
    for (const [k, v] of en) {
      if (catalog.has(k)) assert.deepEqual(placeholders(catalog.get(k)!), placeholders(v), k);
    }
  });

  test(`${lang}.json has no em dash`, () => {
    for (const [k, v] of catalog) assert.ok(typeof v !== "string" || !v.includes("—"), k);
  });

  test(`${lang}.json names its own language`, () => {
    for (const k of ["lang.name", "lang.short"]) {
      const v = catalog.get(k);
      assert.ok(typeof v === "string" && v.trim(), k);
      if (lang !== "en") assert.notEqual(v, en.get(k), `${k} is still English`);
    }
  });
}
