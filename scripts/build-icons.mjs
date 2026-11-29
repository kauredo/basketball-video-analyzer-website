#!/usr/bin/env node
// Regenerates public/ icons from src/assets/brand/: hand-made PNGs are copied,
// sharp renders the 180 and 192 sizes from app-icon.svg. Run: npm run build:icons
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
