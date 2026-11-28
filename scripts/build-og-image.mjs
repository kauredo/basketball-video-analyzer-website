#!/usr/bin/env node
// Renders scripts/og-image.html at 1200x630 in Chrome and writes the social
// preview. Uses the playwright devDependency; falls back to its own Chromium.
import { chromium } from "playwright";
import sharp from "sharp";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const browser = await chromium.launch({ channel: "chrome" }).catch(() => chromium.launch());
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await page.goto(pathToFileURL(resolve("scripts/og-image.html")).href);
await page.evaluate(() => document.fonts.ready);
// Fail rather than ship a fallback face in the image.
const plexLoaded = await page.evaluate(() => document.fonts.check('26px "IBM Plex Mono"'));
if (!plexLoaded) throw new Error("IBM Plex Mono did not load; check the @font-face path in og-image.html");
const png = await page.screenshot({ type: "png" });
await browser.close();
await sharp(png).jpeg({ quality: 86, mozjpeg: true }).toFile("public/images/og-image.jpg");
console.log("public/images/og-image.jpg 1200x630");
