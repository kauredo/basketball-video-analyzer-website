import { Fragment, useEffect, useState } from "react";
import {
  detectPlatform,
  getDownloadLabel,
  getPlatformDisplayName,
  formatFileSize,
  getRecommendedDownload,
  getIntelMacDownload,
  otherPlatforms,
  platformSublabel,
} from "@/utils/platform";
import { RELEASES_URL } from "@/utils/fallback";
import type { ReleaseInfo, PlatformAsset, Platform } from "@/types/github";

type Variant = "plain" | "hero" | "band";
type Desktop = "windows" | "macos" | "linux";

interface DownloadButtonProps {
  release: ReleaseInfo;
  className?: string;
  variant?: Variant;
}

const GITHUB_URL = "https://github.com/kauredo/basketball-video-analyzer";
const ALL: Desktop[] = ["windows", "macos", "linux"];
const listFormat = new Intl.ListFormat("en", { type: "conjunction" });

function trackDownload(platform: string, version: string, fileType?: string) {
  if (typeof window !== "undefined" && "gtag" in window) {
    (window as any).gtag("event", "download", {
      event_category: "engagement",
      event_label: `${platform}-${version}`,
      platform,
      version,
      file_type: fileType,
    });
  }
}

/** Joins platform links the way English joins a list, so the commas come from Intl. */
function PlatformLinks({ release, platforms, toReleasesPage = false }: {
  release: ReleaseInfo;
  platforms: Desktop[];
  toReleasesPage?: boolean;
}) {
  const links = platforms.map((p) => {
    const asset = toReleasesPage ? null : getRecommendedDownload(release.platforms, p);
    return (
      <a
        href={asset?.url ?? RELEASES_URL}
        className="plat"
        onClick={() => trackDownload(p, release.version, asset?.fileType ?? "release-page")}
      >
        {getPlatformDisplayName(p)}
      </a>
    );
  });
  let next = 0;
  return (
    <>
      {listFormat.formatToParts(platforms).map((part, i) => (
        <Fragment key={i}>{part.type === "element" ? links[next++] : part.value}</Fragment>
      ))}
    </>
  );
}

function DownloadIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="w-5 h-5 flex-none" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 20h14" />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="w-[1.125rem] h-[1.125rem] flex-none text-warm-400" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 12h15m0 0-5.5-5.5M19 12l-5.5 5.5" />
    </svg>
  );
}

export function DownloadButton({ release, className = "", variant = "plain" }: DownloadButtonProps) {
  const [userPlatform, setUserPlatform] = useState<Platform>("unknown");
  const [recommended, setRecommended] = useState<PlatformAsset | null>(null);

  useEffect(() => {
    const platform = detectPlatform();
    setUserPlatform(platform);
    setRecommended(getRecommendedDownload(release.platforms, platform));
  }, [release.platforms]);

  const onInk = variant === "band";
  const isPhone = userPlatform === "mobile";

  // Server render, a phone, or a desktop the release has no file for: no
  // installer to offer, so the button goes to the releases page.
  const lines = recommended
    ? platformSublabel(userPlatform, release.version, formatFileSize(recommended.size))
    : variant === "hero"
      ? [listFormat.format(ALL.map(getPlatformDisplayName)), release.version]
      : [release.version];

  const button = (
    <a
      href={recommended?.url ?? RELEASES_URL}
      className={`download-btn btn-lg ${onInk ? "download-btn-paper" : ""}`}
      onClick={() =>
        recommended
          ? trackDownload(userPlatform, release.version, recommended.fileType)
          : trackDownload("unknown", release.version, "release-page")
      }
    >
      <DownloadIcon />
      {/* The hero keeps two lines' height so a one-line Windows or Linux sublabel does not move the page. */}
      <span className={`flex flex-col items-start gap-0.5 ${variant === "hero" ? "justify-center min-h-[4.025rem]" : ""}`}>
        <span className="font-display font-bold text-[1.0625rem] leading-6 whitespace-nowrap">
          {recommended ? `Download for ${getDownloadLabel(userPlatform)}` : "Download"}
        </span>
        <span className={`font-mono font-normal text-[0.8125rem] leading-[1.2rem] whitespace-nowrap ${onInk ? "text-warm-700" : "text-warm-400"}`}>
          {variant === "hero"
            ? lines.map((line) => <span key={line} className="block">{line}</span>)
            : lines.join(" · ")}
        </span>
      </span>
    </a>
  );

  const intelMac = userPlatform === "macos" ? getIntelMacDownload(release.platforms) : null;
  const intelLink = intelMac && (
    <a
      href={intelMac.url}
      onClick={() => trackDownload("macos-x64", release.version, intelMac.fileType)}
      className={`plat mt-2 text-sm ${onInk ? "text-warm-400" : "text-warm-700"}`}
    >
      Intel Mac? Download the Intel build
    </a>
  );

  const phoneSentence = "It runs on a laptop or desktop, not on a phone.";

  if (variant === "plain") {
    if (isPhone) {
      return (
        <span className={`inline-flex flex-col items-start gap-2 ${className}`}>
          <span className="text-warm-900">{phoneSentence}</span>
          <span className="text-sm text-warm-700">
            <PlatformLinks release={release} platforms={ALL} toReleasesPage />
          </span>
        </span>
      );
    }
    return (
      <span className={`inline-flex flex-col items-start ${className}`}>
        {button}
        {intelLink}
      </span>
    );
  }

  if (variant === "hero") {
    return (
      <div className={`flex flex-col items-start ${className}`}>
        {isPhone ? <p className="text-base leading-normal text-warm-900">{phoneSentence}</p> : button}
        {intelLink}
        <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm leading-normal text-warm-700">
          <span>
            {recommended ? "Also for " : null}
            <PlatformLinks
              release={release}
              platforms={recommended ? otherPlatforms(userPlatform) : ALL}
              toReleasesPage={isPhone}
            />
          </span>
          <span>Free &amp; open source</span>
        </p>
      </div>
    );
  }

  if (isPhone) {
    const fileTypes: Record<Desktop, string> = {
      windows: ".exe",
      macos: ".dmg, Apple Silicon",
      linux: ".deb or .rpm",
    };
    return (
      <div className={`flex flex-col ${className}`}>
        {ALL.map((p) => (
          <a
            key={p}
            href={RELEASES_URL}
            onClick={() => trackDownload(p, release.version, "release-page")}
            className="flex items-center justify-between min-h-12 px-1 border-b border-ink-rule first:border-t text-warm-50 font-display font-medium text-[1.0625rem] transition-colors duration-[120ms] hover:bg-ink-raised"
          >
            <span>
              {getPlatformDisplayName(p)}{" "}
              <span className="font-body font-normal text-[0.9375rem] text-warm-400">· {fileTypes[p]}</span>
            </span>
            <ArrowIcon />
          </a>
        ))}
        <p className="mt-4 flex items-center justify-between text-[0.9375rem]">
          <a href={GITHUB_URL} className="plat inline-flex items-center min-h-11 text-warm-50">View on GitHub</a>
          <span className="font-mono text-[0.8125rem] text-warm-500">{release.version}</span>
        </p>
      </div>
    );
  }

  return (
    <div className={`flex flex-col items-start ${className}`}>
      <div className="flex flex-wrap items-stretch gap-3">
        {button}
        <a
          href={GITHUB_URL}
          className="flex items-center justify-center px-[1.125rem] py-3 border border-ink-rule-2 text-warm-50 font-display font-medium text-base transition-colors duration-[120ms] hover:bg-ink-raised"
        >
          View on GitHub
        </a>
      </div>
      {intelLink}
      <p className="mt-4 font-mono text-[0.8125rem] text-warm-500">
        {recommended ? "Also for " : null}
        <PlatformLinks release={release} platforms={recommended ? otherPlatforms(userPlatform) : ALL} />
        {` · ${release.version}`}
      </p>
    </div>
  );
}
