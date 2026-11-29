import type { Platform, Architecture, PlatformAsset } from "@/types/github";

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

/** The lines under the button label. The Mac build names its chip on a line of its own. */
export function platformSublabel(platform: Platform, version: string, size: string): string[] {
  const line = `${version} · ${size}`;
  return platform === "macos" ? ["Apple Silicon (M1 or newer)", line] : [line];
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
  ).sort((a, b) => Number(a.fileType === "zip") - Number(b.fileType === "zip"));

  if (platformOptions.length === 0) {
    return null;
  }

  const archMatch = platformOptions.find(
    asset => asset.architecture === userArch
  );
  if (archMatch) {
    return archMatch;
  }

  return platformOptions[0];
}
