#!/usr/bin/env node
// Regenerates the site's icons from the brand package copies in
// src/assets/brand/. Where the package ships a hand-made PNG at the exact size
// (16, 32, 48, 512) it is copied as is. 180 and 192 have no export, so sharp
// renders them from app-icon.svg. The 16 px PNG is the small-size cut and is
// used at 16 px only. favicon.svg gets the full mark, because a browser draws
// an SVG favicon at any size, bookmark tiles included.
import sharp from "sharp";
import { execFileSync } from "node:child_process";
import { copyFileSync, readFileSync } from "node:fs";

const brand = "src/assets/brand";
const appIcon = readFileSync(`${brand}/app-icon.svg`, "utf8");
// iOS masks home-screen icons itself and paints transparent corners black,
// so the apple-touch icon is a full-bleed ink square.
const fullBleed = Buffer.from(appIcon.replace(' rx="20"', ""));

const copies = [
  [`${brand}/app-icon.svg`, "public/favicon.svg"],
  [`${brand}/favicon-16.png`, "public/favicon-16x16.png"],
  [`${brand}/app-32.png`, "public/favicon-32x32.png"],
  [`${brand}/app-512.png`, "public/favicon.png"],
  [`${brand}/app-512.png`, "public/icon-512.png"],
];
for (const [from, to] of copies) {
  copyFileSync(from, to);
  console.log(`  ${to}  copied from ${from}`);
}

await sharp(fullBleed, { density: 384 }).resize(180, 180).png().toFile("public/apple-touch-icon.png");
console.log("  public/apple-touch-icon.png  180px  full-bleed");
await sharp(Buffer.from(appIcon), { density: 384 }).resize(192, 192).png().toFile("public/icon-192.png");
console.log("  public/icon-192.png  192px");

execFileSync("magick", [`${brand}/favicon-16.png`, `${brand}/app-32.png`, `${brand}/app-48.png`, "public/icon.ico"]);
console.log("  public/icon.ico  16 (small cut), 32, 48");
