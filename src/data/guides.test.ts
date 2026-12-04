import { test } from "node:test";
import assert from "node:assert/strict";
import { guides, GUIDE_GROUPS } from "./guides.ts";
import { routes } from "../i18n/routes.ts";

test("every comparison names the other tool", () => {
  for (const g of guides) {
    if (g.group === "compare") assert.ok(g.short.trim(), g.route);
  }
});

test("every guide is filed in a known group, and no group is empty", () => {
  for (const g of guides) assert.ok(GUIDE_GROUPS.includes(g.group), g.route);
  for (const group of GUIDE_GROUPS) {
    assert.ok(guides.some((g) => g.group === group), group);
  }
});

test("every guide is an indexed page", () => {
  for (const g of guides) assert.ok(routes[g.route]?.indexed, g.route);
});
