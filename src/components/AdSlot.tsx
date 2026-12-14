"use client";

import { useEffect, useRef } from "react";

interface AdSlotProps {
  variant: "banner" | "mobile-sticky";
  label: string;
  description?: string;
}

export function AdSlot({ variant, label, description }: AdSlotProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const scriptSrc =
    variant === "banner"
      ? process.env.NEXT_PUBLIC_AD_BANNER_SCRIPT_SRC?.trim()
      : process.env.NEXT_PUBLIC_AD_MOBILE_SCRIPT_SRC?.trim();

  const sponsorImage =
    variant === "banner"
      ? process.env.NEXT_PUBLIC_SPONSOR_IMAGE_URL?.trim()
      : undefined;
  const sponsorTarget =
    variant === "banner"
      ? process.env.NEXT_PUBLIC_SPONSOR_TARGET_URL?.trim()
      : undefined;
  const sponsorLabel =
    process.env.NEXT_PUBLIC_SPONSOR_LABEL?.trim() || label;

  useEffect(() => {
    if (!scriptSrc || !containerRef.current) return;
    // Inject external ad network script cleanly inside the isolated slot container
    const el = containerRef.current;
    el.innerHTML = "";
    const script = document.createElement("script");
    script.src = scriptSrc;
    script.async = true;
    script.setAttribute("data-cfasync", "false");
    el.appendChild(script);
    return () => {
      el.innerHTML = "";
    };
  }, [scriptSrc]);

  if (variant === "mobile-sticky") {
    if (scriptSrc) {
      return (
        <div
          ref={containerRef}
          className="flex min-h-[36px] flex-1 items-center justify-center overflow-hidden"
        />
      );
    }

    return (
      <div className="flex items-center gap-2 text-xs text-[var(--ink-secondary)]">
        <span className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 font-semibold text-[var(--ink-secondary)]">
          {label}
        </span>
        <span>SaveYours gratis tanpa login</span>
      </div>
    );
  }

  // Banner variant (728x90 / Responsive)
  if (sponsorImage && sponsorTarget) {
    return (
      <div className="overflow-hidden rounded-[16px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3">
        <div className="mb-2 flex items-center justify-between">
          <span className="inline-block rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--ink-secondary)]">
            {sponsorLabel}
          </span>
        </div>
        <a
          href={sponsorTarget}
          target="_blank"
          rel="noopener noreferrer sponsored"
          className="block overflow-hidden rounded-[10px]"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={sponsorImage}
            alt={sponsorLabel}
            className="mx-auto max-h-[110px] w-full object-contain"
          />
        </a>
      </div>
    );
  }

  if (scriptSrc) {
    return (
      <div className="rounded-[16px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3">
        <span className="mb-2 inline-block rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--ink-secondary)]">
          {label}
        </span>
        <div
          ref={containerRef}
          className="flex min-h-[90px] w-full items-center justify-center overflow-hidden"
        />
      </div>
    );
  }

  return (
    <div className="flex min-h-[84px] flex-col items-start justify-between gap-2 rounded-[16px] border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 py-4 sm:flex-row sm:items-center">
      <div>
        <span className="inline-block rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--ink-secondary)]">
          {label}
        </span>
        {description && (
          <p className="mt-1.5 text-sm text-[var(--ink-secondary)]">
            {description}
          </p>
        )}
      </div>
      <span className="font-tabular text-xs text-[var(--ink-muted)]">
        728x90 / Responsive
      </span>
    </div>
  );
}
