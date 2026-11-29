import { test } from "node:test";
import assert from "node:assert/strict";
import { parseAssets } from "./assets.ts";
import {
  getRecommendedDownload,
  getIntelMacDownload,
  platformFromNavigator,
  detectPlatform,
  otherPlatforms,
  getDownloadLabel,
  formatFileSize,
  platformSublabel,
} from "./platform.ts";

const release = (names: string[]) =>
  parseAssets(
    names.map((name, id) => ({
      id,
      name,
      browser_download_url: `https://example.test/${name}`,
      size: 1,
      download_count: 0,
      content_type: "application/octet-stream",
    })),
  );

const both = release([
  "BasketballVideoAnalyzer-x64.dmg",
  "BasketballVideoAnalyzer.dmg",
  "BasketballVideoAnalyzer-darwin-x64-1.14.0.zip",
  "BasketballVideoAnalyzer-darwin-arm64-1.14.0.zip",
]);

test("a Mac gets the Apple Silicon DMG even when an Intel one ships", () => {
  assert.equal(getRecommendedDownload(both, "macos")?.filename, "BasketballVideoAnalyzer.dmg");
});

test("a Mac gets a DMG over a zip when no Apple Silicon DMG exists", () => {
  const noArmDmg = release([
    "BasketballVideoAnalyzer-x64.dmg",
    "BasketballVideoAnalyzer-darwin-arm64-1.14.0.zip",
  ]);
  assert.equal(getRecommendedDownload(noArmDmg, "macos")?.fileType, "dmg");
});

test("the Intel DMG is found when it ships, and only then", () => {
  assert.equal(getIntelMacDownload(both)?.filename, "BasketballVideoAnalyzer-x64.dmg");
  assert.equal(getIntelMacDownload(release(["BasketballVideoAnalyzer.dmg"])), null);
});

const withNavigator = (navigator: object, run: () => void) => {
  (globalThis as any).window = { navigator };
  try {
    run();
  } finally {
    delete (globalThis as any).window;
  }
};
const withUserAgent = (ua: string, run: () => void) =>
  withNavigator({ userAgent: ua, platform: "Linux" }, run);

test("Linux picks the package for its own architecture", () => {
  const linux = release([
    "basketball-video-analyzer_1.14.0_arm64.deb",
    "basketball-video-analyzer_1.14.0_amd64.deb",
  ]);
  withUserAgent("Mozilla/5.0 (X11; Linux x86_64)", () =>
    assert.equal(getRecommendedDownload(linux, "linux")?.architecture, "x64"),
  );
  withUserAgent("Mozilla/5.0 (X11; Linux aarch64)", () =>
    assert.equal(getRecommendedDownload(linux, "linux")?.architecture, "arm64"),
  );
});

const IPHONE_UA =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1";
const MAC_UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15";

test("an iPhone is a phone, not a Mac", () => {
  assert.equal(platformFromNavigator({ userAgent: IPHONE_UA, platform: "iPhone", maxTouchPoints: 5 }), "mobile");
});

test("an iPad asking for the desktop site is still a tablet", () => {
  assert.equal(platformFromNavigator({ userAgent: MAC_UA, platform: "MacIntel", maxTouchPoints: 5 }), "mobile");
});

test("an Android phone is a phone, not Linux", () => {
  const ua =
    "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";
  assert.equal(platformFromNavigator({ userAgent: ua, platform: "Linux armv81", maxTouchPoints: 5 }), "mobile");
});

test("a Mac without touch is a Mac", () => {
  assert.equal(platformFromNavigator({ userAgent: MAC_UA, platform: "MacIntel", maxTouchPoints: 0 }), "macos");
});

test("a Windows PC is Windows", () => {
  const ua =
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
  assert.equal(platformFromNavigator({ userAgent: ua, platform: "Win32", maxTouchPoints: 0 }), "windows");
});

test("a Linux desktop is Linux", () => {
  const ua =
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
  assert.equal(platformFromNavigator({ userAgent: ua, platform: "Linux x86_64", maxTouchPoints: 0 }), "linux");
});

test("a phone gets no recommended download", () => {
  assert.equal(getRecommendedDownload(both, "mobile"), null);
});

test("detectPlatform reads an iPhone as a phone", () => {
  withUserAgent(IPHONE_UA, () => assert.equal(detectPlatform(), "mobile"));
});

test("detectPlatform without a window is unknown", () => {
  assert.equal(detectPlatform(), "unknown");
});

test("detectPlatform reads a touch Mac as an iPad", () => {
  withNavigator({ userAgent: MAC_UA, platform: "MacIntel", maxTouchPoints: 5 }, () =>
    assert.equal(detectPlatform(), "mobile"),
  );
});

test("a Mac with one touch point or none reported is a Mac", () => {
  assert.equal(platformFromNavigator({ userAgent: MAC_UA, platform: "MacIntel", maxTouchPoints: 1 }), "macos");
  assert.equal(platformFromNavigator({ userAgent: MAC_UA, platform: "MacIntel" }), "macos");
});

test("a navigator without platform still resolves from the user agent", () => {
  assert.equal(platformFromNavigator({ userAgent: MAC_UA }), "macos");
  assert.equal(platformFromNavigator({ userAgent: "" }), "unknown");
});

test("an iPad and an Android tablet are phones for download purposes", () => {
  const ipad =
    "Mozilla/5.0 (iPad; CPU OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1";
  const androidTablet =
    "Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
  assert.equal(platformFromNavigator({ userAgent: ipad, platform: "iPad", maxTouchPoints: 5 }), "mobile");
  assert.equal(platformFromNavigator({ userAgent: androidTablet, platform: "Linux aarch64", maxTouchPoints: 10 }), "mobile");
});

test("an unknown platform gets no recommended download", () => {
  assert.equal(getRecommendedDownload(both, "unknown"), null);
});

test("otherPlatforms lists the desktop platforms other than this one", () => {
  assert.deepEqual(otherPlatforms("macos"), ["windows", "linux"]);
  assert.deepEqual(otherPlatforms("windows"), ["macos", "linux"]);
  assert.deepEqual(otherPlatforms("mobile"), ["windows", "macos", "linux"]);
  assert.deepEqual(otherPlatforms("unknown"), ["windows", "macos", "linux"]);
});

test("the Mac button says Mac", () => {
  assert.equal(getDownloadLabel("macos"), "Mac");
});

test("file sizes round to whole megabytes and keep a decimal for kilobytes", () => {
  assert.equal(formatFileSize(218045867), "208 MB");
  assert.equal(formatFileSize(1536), "1.5 KB");
});

test("the Mac sublabel names the chip on its own line", () => {
  assert.deepEqual(platformSublabel("macos", "1.17.0", "208 MB"), ["Apple Silicon (M1 or newer)", "1.17.0 · 208 MB"]);
  assert.deepEqual(platformSublabel("windows", "1.17.0", "210 MB"), ["1.17.0 · 210 MB"]);
});
