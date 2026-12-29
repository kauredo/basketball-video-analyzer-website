import type { Platform, Architecture, PlatformAsset, ReleaseInfo } from "@/types/github";
import { RELEASES_URL } from "./fallback.ts";

export interface NavigatorLike {
  userAgent: string;
  platform?: string;
  maxTouchPoints?: number;
}

export function platformFromNavigator(nav: NavigatorLike): Platform {
  const userAgent = nav.userAgent.toLowerCase();
  const platform = (nav.platform ?? "").toLowerCase();

  // Phones and tablets first: iOS user agents say "like Mac OS X" and Android
  // ones say "Linux", so the desktop checks below would offer them a DMG or a
  // .deb they cannot run.
  if (/iphone|ipad|ipod|android/.test(userAgent)) return "mobile";
  // iPadOS 13+ Safari asks for the desktop site and reports a Mac. Macs have
  // no touch screen, so touch points give the iPad away.
  if (platform === "macintel" && (nav.maxTouchPoints ?? 0) > 1) return "mobile";

  if (platform.includes("mac") || userAgent.includes("mac os")) return "macos";
  if (platform.includes("win") || userAgent.includes("windows")) return "windows";
  if (platform.includes("linux") || userAgent.includes("linux")) return "linux";
  return "unknown";
}

export function detectPlatform(): Platform {
  if (typeof window === "undefined") return "unknown"; // Server-side rendering
  return platformFromNavigator(window.navigator);
}

export function getArchitecture(): Architecture {
  if (typeof window === "undefined") {
    return "unknown";
  }

  const userAgent = window.navigator.userAgent.toLowerCase();

  // Arm Linux browsers say so ("Linux aarch64"); Mac browsers never do.
  if (userAgent.includes("aarch64") || userAgent.includes("arm64")) {
    return "arm64";
  }

  // Default to x64 for most platforms
  return "x64";
}

export function getPlatformDisplayName(platform: Platform): string {
  switch (platform) {
    case "macos":
      return "macOS";
    case "windows":
      return "Windows";
    case "linux":
      return "Linux";
    default:
      return "Unknown";
  }
}

export function getDownloadLabel(platform: Platform): string {
  return platform === "macos" ? "Mac" : getPlatformDisplayName(platform);
}

/** The desktop platforms other than this one; all three when it is unknown or a phone. */
export function otherPlatforms(platform: Platform): Array<"windows" | "macos" | "linux"> {
  const all = ["windows", "macos", "linux"] as const;
  return all.filter(p => p !== platform);
}

/** The lines under the button label. The Mac build names its chip (`chip`) on a line of its own. */
export function platformSublabel(platform: Platform, version: string, size: string, chip: string): string[] {
  const line = `${version} · ${size}`;
  return platform === "macos" ? [chip, line] : [line];
}

export function formatFileSize(bytes: number): string {
  const sizes = ["Bytes", "KB", "MB", "GB"];
  if (bytes === 0) return "0 Bytes";

  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  const size = (bytes / Math.pow(1024, i)).toFixed(i >= 2 ? 0 : 1);

  return `${size} ${sizes[i]}`;
}

/** The Intel Mac DMG, when a release has one. */
export function getIntelMacDownload(platformAssets: PlatformAsset[]): PlatformAsset | null {
  return (
    platformAssets.find(
      asset => asset.platform === "macos" && asset.fileType === "dmg" && asset.architecture === "x64"
    ) ?? null
  );
}

// GitHub lists the .rpm before the .deb, and most Linux visitors need the .deb.
function fileTypeRank({ fileType }: PlatformAsset): number {
  return fileType === "zip" ? 2 : fileType === "rpm" ? 1 : 0;
}

export function getRecommendedDownload(
  platformAssets: PlatformAsset[],
  userPlatform: Platform
): PlatformAsset | null {
  // Every Mac browser reports "Intel Mac OS X", Apple Silicon included, so
  // the user agent cannot tell them apart. Most Macs now are Apple Silicon:
  // offer that build, and the button links the Intel one beside it.
  const userArch = userPlatform === "macos" ? "arm64" : getArchitecture();

  const platformAssetsForUser = platformAssets.filter(
    asset => asset.platform === userPlatform
  );
  // Installers first: a Mac with a DMG gets the DMG, never a zip.
  const installers = platformAssetsForUser.filter(
    asset => asset.fileType === "dmg"
  );
  const platformOptions = (
    userPlatform === "macos" && installers.length > 0
      ? installers
      : platformAssetsForUser
  ).sort((a, b) => fileTypeRank(a) - fileTypeRank(b));

  if (platformOptions.length === 0) {
    return null;
  }

  const archMatch = platformOptions.find(
    asset => asset.architecture === userArch
  );
  if (archMatch) {
    return archMatch;
  }

  // A Linux package for another chip will not install, so send them to the releases page.
  return userPlatform === "linux" && userArch !== "unknown" ? null : platformOptions[0];
}

export type Desktop = "windows" | "macos" | "linux";
export type DownloadVariant = "plain" | "hero" | "band";

const DESKTOPS: Desktop[] = ["windows", "macos", "linux"];

/** The download block's words, from the `download` section of a catalog in src/i18n/. */
export interface DownloadStrings {
  /** "Download for {platform}". */
  button: string;
  plain: string;
  appleSilicon: string;
  intel: string;
  rpm: string;
  windowsWarning: string;
  alsoFor: string;
}

/** A link the download block renders, with what analytics records for it. */
export interface DownloadLink {
  href: string;
  label: string;
  platform: string;
  fileType: string;
}

export interface DownloadPlan {
  phone: boolean;
  /** The big button. A phone gets none: there is no installer it can run. */
  button: (DownloadLink & { lines: string[] }) | null;
  /** A second file for the same platform, under the button: the Intel DMG on a Mac, the .rpm beside a .deb on Linux. */
  alternate: DownloadLink | null;
  /** The SmartScreen warning, when the button is the Windows installer. */
  note: string | null;
  /** "Also for" when the button has a file, then the platform links. */
  othersPrefix: string;
  others: DownloadLink[];
}

/** What the download block shows for this variant, platform and release, in `s`'s language. */
export function getDownloadPlan(
  variant: DownloadVariant,
  platform: Platform,
  release: ReleaseInfo,
  s: DownloadStrings,
  locale = "en",
): DownloadPlan {
  const listFormat = new Intl.ListFormat(locale, { type: "conjunction" });
  if (platform === "mobile") {
    return {
      phone: true,
      button: null,
      alternate: null,
      note: null,
      othersPrefix: "",
      others: DESKTOPS.map(p => ({
        href: RELEASES_URL,
        label: getPlatformDisplayName(p),
        platform: p,
        fileType: "release-page-mobile",
      })),
    };
  }

  const recommended = getRecommendedDownload(release.platforms, platform);
  // A desktop the release has no file for, or the server render: the button
  // goes to the releases page.
  const lines = recommended
    ? platformSublabel(platform, release.version, formatFileSize(recommended.size), s.appleSilicon)
    : variant === "hero"
      ? [listFormat.format(DESKTOPS.map(getPlatformDisplayName)), release.version]
      : [release.version];
  const intelMac = platform === "macos" ? getIntelMacDownload(release.platforms) : null;
  const rpm =
    recommended?.fileType === "deb"
      ? release.platforms.find(a => a.fileType === "rpm" && a.architecture === recommended.architecture)
      : undefined;
  const alternate: DownloadLink | null = intelMac
    ? { href: intelMac.url, label: s.intel, platform: "macos-x64", fileType: intelMac.fileType }
    : rpm
      ? { href: rpm.url, label: s.rpm, platform: "linux", fileType: rpm.fileType }
      : null;

  return {
    phone: false,
    button: {
      href: recommended?.url ?? RELEASES_URL,
      label: recommended ? s.button.replace("{platform}", getDownloadLabel(platform)) : s.plain,
      platform,
      fileType: recommended?.fileType ?? "release-page",
      lines,
    },
    alternate,
    note: platform === "windows" && recommended ? s.windowsWarning : null,
    othersPrefix: recommended ? `${s.alsoFor} ` : "",
    others: (recommended ? otherPlatforms(platform) : DESKTOPS).map(p => {
      const asset = getRecommendedDownload(release.platforms, p);
      return {
        href: asset?.url ?? RELEASES_URL,
        label: getPlatformDisplayName(p),
        platform: p,
        fileType: asset?.fileType ?? "release-page",
      };
    }),
  };
}
