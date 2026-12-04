// @ts-check
import { defineConfig } from "astro/config";
import tailwind from "@astrojs/tailwind";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import { pageDates } from "./src/data/pageDates.ts";
import { langs, htmlLang } from "./src/i18n/routes.ts";

// https://astro.build/config
export default defineConfig({
  site: "https://basketballvideoanalyzer.com",
  trailingSlash: "always",
  redirects: {
    "/download": "/",
    "/pricing": "/",
  },
  integrations: [
    tailwind({
      configFile: "./tailwind.config.cjs",
    }),
    react(),
    sitemap({
      // English at /, every other language under /<code>/. The sitemap writes
      // the hreflang alternates for all eleven from this map.
      i18n: {
        defaultLocale: "en",
        locales: Object.fromEntries(langs.map((l) => [l, htmlLang[l]])),
      },
      // The per-language 404 pages are ordinary routes, so they need filtering out.
      filter: (page) => !/\/404\/?$/.test(new URL(page).pathname),
      serialize(item) {
        const dates = pageDates[new URL(item.url).pathname];
        if (dates) item.lastmod = dates.modified;
        return item;
      },
    }),
  ],
  build: {
    // Enable CSS and JS minification
    inlineStylesheets: "auto",
  },
  compressHTML: true,
  vite: {
    define: {
      "process.env.NODE_ENV": JSON.stringify(process.env.NODE_ENV),
    },
    build: {
      // One stylesheet for every page. With splitting on, the 26 page entries
      // (13 pages, English and [lang]) made two overlapping chunks, and every
      // page blocked on both.
      cssCodeSplit: false,
      // Rollup options for better tree shaking
      rollupOptions: {
        output: {
          manualChunks: {
            // Separate vendor chunks for better caching
            vendor: ['react', 'react-dom'],
          },
        },
      },
    },
  },
});
