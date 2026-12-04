import { test } from "node:test";
import assert from "node:assert/strict";
import { pageDates } from "./pageDates.ts";
import { langs, path, routes, type RouteId } from "../i18n/routes.ts";
import { jsonLd } from "../utils/jsonLd.ts";

test("every indexed page has dates in every language", () => {
  for (const id of Object.keys(routes) as RouteId[]) {
    if (!routes[id].indexed) continue;
    for (const lang of langs) {
      const p = path(id, lang);
      assert.ok(pageDates[p], `${p} is missing from pageDates`);
    }
  }
});

test("dates are ISO days and modified is not before published", () => {
  for (const [path, { published, modified }] of Object.entries(pageDates)) {
    assert.match(published, /^\d{4}-\d{2}-\d{2}$/, path);
    assert.match(modified, /^\d{4}-\d{2}-\d{2}$/, path);
    assert.ok(modified >= published, path);
  }
});

test("jsonLd cannot close the script tag", () => {
  const out = jsonLd({ v: "</script><script>alert(1)</script>" });
  assert.ok(!out.includes("<"));
  assert.deepEqual(JSON.parse(out), { v: "</script><script>alert(1)</script>" });
});
