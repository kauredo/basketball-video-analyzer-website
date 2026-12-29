import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseAssets } from "./assets.ts";
import { RELEASES_URL } from "./fallback.ts";
import {
  getRecommendedDownload,
  getIntelMacDownload,
  platformFromNavigator,
  detectPlatform,
  getDownloadPlan,
  otherPlatforms,
  getDownloadLabel,
  formatFileSize,
  platformSublabel,
} from "./platform.ts";

const en = JSON.parse(readFileSync(new URL("../i18n/en.json", import.meta.url), "utf8")).download;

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
  assert.deepEqual(platformSublabel("macos", "1.17.0", "208 MB", en.appleSilicon), ["Apple Silicon (M1 or newer)", "1.17.0 · 208 MB"]);
  assert.deepEqual(platformSublabel("windows", "1.17.0", "210 MB", en.appleSilicon), ["1.17.0 · 210 MB"]);
});

const DL = "https://github.com/kauredo/basketball-video-analyzer/releases/download/v1.17.0/";
const fullRelease = (names: string[]) => ({
  version: "1.17.0",
  releaseDate: new Date("2026-11-28"),
  releaseNotes: "",
  isPrerelease: false,
  downloadCount: 0,
  platforms: parseAssets(
    names.map((name, id) => ({
      id,
      name,
      browser_download_url: DL + name,
      size: 218045867,
      download_count: 0,
      content_type: "application/octet-stream",
    })),
  ),
});
const everything = fullRelease([
  "BasketballVideoAnalyzer.dmg",
  "BasketballVideoAnalyzer-x64.dmg",
  "BasketballVideoAnalyzer-1.17.0.Setup.exe",
  "basketball-video-analyzer_1.17.0_amd64.deb",
]);
const noIntel = fullRelease(["BasketballVideoAnalyzer.dmg", "BasketballVideoAnalyzer-1.17.0.Setup.exe"]);
const VARIANTS = ["plain", "hero", "band"] as const;

test("a phone is never offered an installer URL", () => {
  for (const variant of VARIANTS) {
    const plan = getDownloadPlan(variant, "mobile", everything, en);
    assert.equal(plan.phone, true);
    assert.equal(plan.button, null);
    assert.equal(plan.alternate, null);
    assert.deepEqual(plan.others.map((l) => l.label), ["Windows", "macOS", "Linux"]);
    for (const link of plan.others) {
      assert.equal(link.href, RELEASES_URL);
      assert.equal(link.fileType, "release-page-mobile");
    }
  }
});

test("a Mac gets the Apple Silicon DMG and the Intel link when an Intel DMG ships", () => {
  const plan = getDownloadPlan("hero", "macos", everything, en);
  assert.equal(plan.button?.href, DL + "BasketballVideoAnalyzer.dmg");
  assert.equal(plan.button?.label, "Download for Mac");
  assert.deepEqual(plan.button?.lines, ["Apple Silicon (M1 or newer)", "1.17.0 · 208 MB"]);
  assert.equal(plan.alternate?.href, DL + "BasketballVideoAnalyzer-x64.dmg");
  assert.equal(plan.alternate?.platform, "macos-x64");
  assert.equal(plan.othersPrefix, "Also for ");
  assert.deepEqual(plan.others.map((l) => l.platform), ["windows", "linux"]);
});

test("a Mac gets no Intel link when no Intel DMG ships", () => {
  assert.equal(getDownloadPlan("hero", "macos", noIntel, en).alternate, null);
});

test("Windows gets the installer and links to the other two", () => {
  const plan = getDownloadPlan("band", "windows", everything, en);
  assert.equal(plan.button?.href, DL + "BasketballVideoAnalyzer-1.17.0.Setup.exe");
  assert.equal(plan.button?.label, "Download for Windows");
  assert.deepEqual(plan.button?.lines, ["1.17.0 · 208 MB"]);
  assert.equal(plan.alternate, null);
  assert.deepEqual(plan.others.map((l) => l.platform), ["macos", "linux"]);
});

test("Linux gets the .deb", () => {
  const plan = getDownloadPlan("plain", "linux", everything, en);
  assert.equal(plan.button?.href, DL + "basketball-video-analyzer_1.17.0_amd64.deb");
  assert.equal(plan.button?.label, "Download for Linux");
});

test("an unknown desktop gets the releases page and all three platforms", () => {
  const hero = getDownloadPlan("hero", "unknown", everything, en);
  assert.equal(hero.button?.href, RELEASES_URL);
  assert.equal(hero.button?.label, "Download");
  assert.equal(hero.button?.fileType, "release-page");
  assert.deepEqual(hero.button?.lines, ["Windows, macOS, and Linux", "1.17.0"]);
  assert.equal(hero.othersPrefix, "");
  assert.deepEqual(hero.others.map((l) => l.platform), ["windows", "macos", "linux"]);
  assert.deepEqual(getDownloadPlan("plain", "unknown", everything, en).button?.lines, ["1.17.0"]);
});

test("a desktop the release has no file for keeps its own platform in analytics", () => {
  const plan = getDownloadPlan("band", "linux", noIntel, en);
  assert.equal(plan.button?.href, RELEASES_URL);
  assert.equal(plan.button?.platform, "linux");
  assert.equal(plan.button?.fileType, "release-page");
  assert.equal(plan.others.find((l) => l.platform === "linux")?.href, RELEASES_URL);
});

// Every asset of the 1.19.1 release, in the order GitHub returns them: the .rpm
// files come before the .deb files.
const real = fullRelease([
  "basketball-video-analyzer-1.19.1-1.arm64.rpm",
  "basketball-video-analyzer-1.19.1-1.x86_64.rpm",
  "basketball-video-analyzer_1.19.1_amd64.deb",
  "basketball-video-analyzer_1.19.1_arm64.deb",
  "BasketballVideoAnalyzer-1.19.1-full.nupkg",
  "BasketballVideoAnalyzer-1.19.1.Setup.exe",
  "BasketballVideoAnalyzer-darwin-arm64-1.19.1.zip",
  "BasketballVideoAnalyzer-darwin-x64-1.19.1.zip",
  "BasketballVideoAnalyzer-x64.dmg",
  "BasketballVideoAnalyzer.dmg",
  "ffmpeg-source-darwin-arm64.tar.gz",
  "ffmpeg-source-darwin-x64.tar.gz",
  "ffmpeg-source-linux-arm64.tar.gz",
  "ffmpeg-source-linux-x64.tar.gz",
  "ffmpeg-source-win32-x64.tar.gz",
  "RELEASES",
]);
const DMG = "BasketballVideoAnalyzer.dmg";
const INTEL_DMG = "BasketballVideoAnalyzer-x64.dmg";

// [visitor, user agent, platform, button file, link under the button, Windows note]
const VISITORS = [
  // Every Mac browser says "Intel", so both chips get the same offer.
  ["an Apple Silicon Mac", MAC_UA, "macos", DMG, INTEL_DMG, null],
  ["an Intel Mac", MAC_UA, "macos", DMG, INTEL_DMG, null],
  ["Windows x64", "Mozilla/5.0 (Windows NT 10.0; Win64; x64)", "windows", "BasketballVideoAnalyzer-1.19.1.Setup.exe", null, en.windowsWarning],
  ["Linux x64", "Mozilla/5.0 (X11; Linux x86_64)", "linux", "basketball-video-analyzer_1.19.1_amd64.deb", "basketball-video-analyzer-1.19.1-1.x86_64.rpm", null],
  ["Linux arm64", "Mozilla/5.0 (X11; Linux aarch64)", "linux", "basketball-video-analyzer_1.19.1_arm64.deb", "basketball-video-analyzer-1.19.1-1.arm64.rpm", null],
  ["an unknown platform", "SomethingElse/1.0", "unknown", null, null, null],
] as const;

for (const [visitor, ua, platform, file, alternate, note] of VISITORS) {
  test(`${visitor} is offered the right files from the real release`, () => {
    withUserAgent(ua, () => {
      for (const variant of VARIANTS) {
        const plan = getDownloadPlan(variant, platform, real, en);
        assert.equal(plan.button?.href, file ? DL + file : RELEASES_URL);
        assert.equal(plan.alternate?.href ?? null, alternate && DL + alternate);
        assert.equal(plan.note, note);
      }
    });
  });
}

test("the Linux alternative is labelled and counted as the .rpm", () => {
  const { alternate } = getDownloadPlan("hero", "linux", real, en);
  assert.deepEqual(
    [alternate?.label, alternate?.platform, alternate?.fileType],
    [en.rpm, "linux", "rpm"],
  );
});

test("the Linux link on another platform is the .deb too", () => {
  const plan = getDownloadPlan("hero", "windows", real, en);
  assert.equal(plan.others.find((l) => l.platform === "linux")?.fileType, "deb");
});

test("a release with only an .rpm puts it on the button, with no second link", () => {
  const plan = getDownloadPlan("hero", "linux", fullRelease(["bva-1.19.1-1.x86_64.rpm"]), en);
  assert.equal(plan.button?.fileType, "rpm");
  assert.equal(plan.alternate, null);
});

test("an .rpm for another architecture is not offered beside the .deb", () => {
  const plan = getDownloadPlan("hero", "linux", fullRelease(["bva-1.19.1-1.arm64.rpm", "bva_1.19.1_amd64.deb"]), en);
  assert.equal(plan.button?.fileType, "deb");
  assert.equal(plan.alternate, null);
});

test("no Windows note without an installer, or on a phone", () => {
  const noExe = fullRelease(["BasketballVideoAnalyzer.dmg"]);
  assert.equal(getDownloadPlan("hero", "windows", noExe, en).note, null);
  assert.equal(getDownloadPlan("hero", "mobile", real, en).note, null);
});

test("the links to the other platforms point at the real release's files", () => {
  withUserAgent("SomethingElse/1.0", () => {
    const { others } = getDownloadPlan("hero", "unknown", real, en);
    assert.deepEqual(others.map((l) => l.href), [
      DL + "BasketballVideoAnalyzer-1.19.1.Setup.exe",
      DL + DMG,
      DL + "basketball-video-analyzer_1.19.1_amd64.deb",
    ]);
  });
});

test("Linux is never handed a package built for the other architecture", () => {
  for (const [ua, other] of [["Linux x86_64", "arm64"], ["Linux aarch64", "amd64"]]) {
    withUserAgent(`Mozilla/5.0 (X11; ${ua})`, () => {
      const release = fullRelease([`bva-1.19.1-1.${other}.rpm`, `bva_1.19.1_${other}.deb`]);
      const plan = getDownloadPlan("hero", "linux", release, en);
      assert.equal(plan.button?.href, RELEASES_URL);
      assert.equal(plan.alternate, null);
    });
  }
});
