import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

test("the analytics snippet puts gtag on window for the download button", () => {
  const layout = readFileSync(new URL("../layouts/BaseLayout.astro", import.meta.url), "utf8");
  const snippet = layout.match(/<script is:inline define:vars[^>]*>([\s\S]*?)<\/script>/)![1];
  const window: any = {};
  window.window = window;
  // Astro's define:vars wraps the script in a function, so do the same.
  runInNewContext(`(function(){const gaId = undefined;${snippet}})()`, window);
  window.gtag("event", "download");
  assert.deepEqual([...window.dataLayer.at(-1)], ["event", "download"]);
});
