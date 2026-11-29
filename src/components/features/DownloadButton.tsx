import { Fragment, useEffect, useState } from "react";
import { detectPlatform, getDownloadPlan, type Desktop, type DownloadLink, type DownloadVariant } from "@/utils/platform";
import type { ReleaseInfo, Platform } from "@/types/github";

interface DownloadButtonProps {
  release: ReleaseInfo;
  className?: string;
  variant?: DownloadVariant;
}

const GITHUB_URL = "https://github.com/kauredo/basketball-video-analyzer";
const listFormat = new Intl.ListFormat("en", { type: "conjunction" });

function track({ platform, fileType }: DownloadLink, version: string) {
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
function PlatformLinks({ links, version }: { links: DownloadLink[]; version: string }) {
  let next = 0;
  return (
    <>
      {listFormat.formatToParts(links.map((l) => l.label)).map((part, i) => {
        if (part.type !== "element") return <Fragment key={i}>{part.value}</Fragment>;
        const link = links[next++];
        return (
          <a key={i} href={link.href} className="plat" onClick={() => track(link, version)}>
            {link.label}
          </a>
        );
      })}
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

  useEffect(() => {
    setUserPlatform(detectPlatform());
  }, []);

  const plan = getDownloadPlan(variant, userPlatform, release);
  const onInk = variant === "band";

  const button = plan.button && (
    <a
      href={plan.button.href}
      className={`download-btn text-[1.0625rem] ${onInk ? "download-btn-paper" : ""}`}
      onClick={() => track(plan.button!, release.version)}
    >
      <DownloadIcon />
      {/* The hero keeps two lines' height so a one-line Windows or Linux sublabel does not move the page. */}
      <span className={`flex flex-col items-start gap-0.5 ${variant === "hero" ? "justify-center min-h-[4.025rem]" : ""}`}>
        <span className="font-display font-bold text-[1.0625rem] leading-6 whitespace-nowrap">{plan.button.label}</span>
        {/* Off the hero the lines share one row, and wrap between lines (never inside one) when the window is narrow. */}
        <span className={`font-mono font-normal text-[0.8125rem] leading-[1.2rem] ${onInk ? "text-warm-700" : "text-warm-400"}`}>
          {variant === "hero"
            ? plan.button.lines.map((line) => <span key={line} className="block whitespace-nowrap">{line}</span>)
            : plan.button.lines.map((line, i) => (
                <Fragment key={line}>
                  {i > 0 && " · "}
                  <span className="whitespace-nowrap">{line}</span>
                </Fragment>
              ))}
        </span>
      </span>
    </a>
  );

  const intelLink = plan.intel && (
    <a
      href={plan.intel.href}
      onClick={() => track(plan.intel!, release.version)}
      className={`plat mt-2 text-sm ${onInk ? "text-warm-400" : "text-warm-700"}`}
    >
      {plan.intel.label}
    </a>
  );

  const others = (
    <>
      {plan.othersPrefix}
      <PlatformLinks links={plan.others} version={release.version} />
    </>
  );

  const phoneSentence = "It runs on a laptop or desktop, not on a phone.";
  // A phone has nothing to install, so its button goes to the homepage's
  // download list, where the coach can pick the file for their laptop.
  const phoneButton = (
    <a href="/#download" className="download-btn min-h-11 font-display font-bold text-[1.0625rem]">
      <DownloadIcon />
      Get it for your laptop
    </a>
  );

  switch (variant) {
    case "plain":
      if (plan.phone) {
        return (
          <span className={`inline-flex flex-col items-start gap-2 ${className}`}>
            <span className="text-warm-900">{phoneSentence}</span>
            {phoneButton}
            <span className="text-sm text-warm-700">{others}</span>
          </span>
        );
      }
      return (
        <span className={`inline-flex flex-col items-start ${className}`}>
          {button}
          {intelLink}
        </span>
      );

    case "hero":
      return (
        <div className={`flex flex-col items-start ${className}`}>
          {plan.phone ? (
            <>
              <p className="mb-3 text-base leading-normal text-warm-900">{phoneSentence}</p>
              {phoneButton}
            </>
          ) : button}
          {intelLink}
          <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm leading-normal text-warm-700">
            <span>{others}</span>
            <span>Free &amp; open source</span>
          </p>
        </div>
      );

    case "band":
      if (plan.phone) {
        const fileTypes: Record<Desktop, string> = {
          windows: ".exe",
          macos: ".dmg, Apple Silicon or Intel",
          linux: ".deb or .rpm",
        };
        return (
          <div className={`flex flex-col ${className}`}>
            {plan.others.map((link) => (
              <a
                key={link.platform}
                href={link.href}
                onClick={() => track(link, release.version)}
                className="flex items-center justify-between min-h-12 px-1 border-b border-ink-rule first:border-t text-warm-50 font-display font-medium text-[1.0625rem] transition-colors duration-[120ms] hover:bg-ink-raised"
              >
                <span>
                  {link.label}{" "}
                  <span className="font-body font-normal text-[0.9375rem] text-warm-400">· {fileTypes[link.platform as Desktop]}</span>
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
            {others}
            {` · ${release.version}`}
          </p>
        </div>
      );
  }
}
