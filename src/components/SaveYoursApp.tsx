"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Check,
  ChevronDown,
  ClipboardPaste,
  Clock,
  Download,
  ExternalLink,
  Eye,
  Film,
  FolderArchive,
  Images,
  Info,
  Link2,
  Loader2,
  Music2,
  RotateCcw,
  SlidersHorizontal,
  Trash2,
  UserRound,
  X,
} from "lucide-react";
import { PLATFORM_DATA, UI_COPY } from "@/lib/copy";
import {
  DEMO_TIKTOK_PHOTO_URL,
  DEMO_TIKTOK_PROFILE_URL,
  detectLink,
  getDemoUrl,
} from "@/lib/platform";
import type {
  HistoryItem,
  Locale,
  MediaFormat,
  PhotoSlideItem,
  PlatformId,
  ProfileVideoItem,
  ResolveErrorResponse,
  ResolvePhotoResult,
  ResolveProfileResult,
  ResolveResult,
  ResolveVideoResult,
} from "@/lib/types";
import { AdSlot } from "./AdSlot";
import { PlatformIcon, SaveYoursMark } from "./PlatformIcons";
import { ThemeToggle } from "./ThemeToggle";

const HISTORY_STORAGE_KEY = "saveyours_history_v1";
const LOCALE_STORAGE_KEY = "saveyours_locale_v1";
const PLATFORMS: PlatformId[] = ["tiktok", "instagram", "youtube", "whatsapp"];

interface SaveYoursAppProps {
  activePlatform?: PlatformId;
}

export function SaveYoursApp({ activePlatform }: SaveYoursAppProps) {
  const [locale, setLocale] = useState<Locale>("id");
  const [urlInput, setUrlInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<ResolveResult | null>(null);
  const [errorState, setErrorState] = useState<ResolveErrorResponse | null>(null);
  const [clipboardNotice, setClipboardNotice] = useState<string | null>(null);

  // Single video or photo gallery state (works standalone or expanded from a TikTok profile item)
  const [selectedProfileVideo, setSelectedProfileVideo] =
    useState<ResolveVideoResult | null>(null);
  const [selectedProfilePhotos, setSelectedProfilePhotos] =
    useState<ResolvePhotoResult | null>(null);
  const [loadingFormatVideoId, setLoadingFormatVideoId] = useState<string | null>(
    null
  );
  const [quickDownloadingId, setQuickDownloadingId] = useState<string | null>(
    null
  );
  const [quickDownloadedIds, setQuickDownloadedIds] = useState<
    Record<string, boolean>
  >({});
  const [downloadedSlides, setDownloadedSlides] = useState<
    Record<number, boolean>
  >({});
  const [isDownloadingZip, setIsDownloadingZip] = useState(false);
  const [zipDownloaded, setZipDownloaded] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const [activeTab, setActiveTab] = useState<"video" | "audio">("video");
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [downloadedIds, setDownloadedIds] = useState<Record<string, boolean>>({});
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [showMobileAd, setShowMobileAd] = useState(true);

  const inputRef = useRef<HTMLInputElement>(null);
  const resultAnchorRef = useRef<HTMLDivElement>(null);

  const copy = UI_COPY[locale];
  const activeMeta = activePlatform ? PLATFORM_DATA[activePlatform] : null;
  const detected = useMemo(() => detectLink(urlInput), [urlInput]);

  useEffect(() => {
    try {
      const savedLocale = localStorage.getItem(LOCALE_STORAGE_KEY);
      if (savedLocale === "id" || savedLocale === "en") {
        setLocale(savedLocale);
      }
      const rawHistory = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (rawHistory) {
        const parsed = JSON.parse(rawHistory) as HistoryItem[];
        if (Array.isArray(parsed)) {
          setHistory(parsed.slice(0, 10));
        }
      }
      const params = new URLSearchParams(window.location.search);
      const sampleParam = params.get("sample");
      const profileParam = params.get("profile");
      const photoParam = params.get("photo");
      if (photoParam) {
        const photoUrl =
          photoParam === "demo" ? DEMO_TIKTOK_PHOTO_URL : photoParam;
        setUrlInput(photoUrl);
        void handleResolve(photoUrl);
      } else if (profileParam) {
        const profileUrl =
          profileParam === "demo"
            ? DEMO_TIKTOK_PROFILE_URL
            : `https://www.tiktok.com/@${profileParam.replace(/^@/, "")}`;
        setUrlInput(profileUrl);
        void handleResolve(profileUrl);
      } else if (
        sampleParam === "tiktok" ||
        sampleParam === "instagram" ||
        sampleParam === "youtube" ||
        sampleParam === "whatsapp"
      ) {
        const sampleUrl = getDemoUrl(sampleParam);
        setUrlInput(sampleUrl);
        void handleResolve(sampleUrl);
      }
    } catch {
      // Ignore storage access restrictions
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function switchLocale(next: Locale) {
    setLocale(next);
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
      // Ignore storage failure
    }
  }

  function pushHistory(item: HistoryItem) {
    setHistory((prev) => {
      const filtered = prev.filter((x) => x.sourceUrl !== item.sourceUrl);
      const next = [item, ...filtered].slice(0, 10);
      try {
        localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage failure
      }
      return next;
    });
  }

  function clearHistory() {
    setHistory([]);
    try {
      localStorage.removeItem(HISTORY_STORAGE_KEY);
    } catch {
      // Ignore storage failure
    }
  }

  async function handleResolve(overrideUrl?: string) {
    const raw = (overrideUrl ?? urlInput).trim();
    if (!raw) {
      inputRef.current?.focus();
      setErrorState({
        errorCode: "INVALID_URL",
        messageId: "Masukkan tautan video atau profil TikTok terlebih dahulu.",
        messageEn: "Paste a video or TikTok profile link first.",
        hintId:
          "Salin tautan video atau profil TikTok (@username), Instagram, YouTube, atau WhatsApp Channel lalu klik Ambil video.",
        hintEn:
          "Copy a video or TikTok profile link (@username), Instagram, YouTube, or a WhatsApp Channel, then click Fetch video.",
      });
      return;
    }

    setClipboardNotice(null);
    setErrorState(null);
    setIsLoading(true);
    setDownloadedIds({});
    setSelectedProfileVideo(null);
    setSelectedProfilePhotos(null);
    setQuickDownloadedIds({});
    setDownloadedSlides({});
    setZipDownloaded(false);

    try {
      const res = await fetch("/api/v1/resolve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: raw, page: 1, pageSize: 12 }),
      });

      const data = await res.json();

      if (!res.ok) {
        setResult(null);
        setErrorState(data as ResolveErrorResponse);
        return;
      }

      const resolved = data as ResolveResult;
      setResult(resolved);
      if (resolved.resultType === "video") {
        const hasVideo = resolved.formats.some((f) => f.kind === "video");
        setActiveTab(hasVideo ? "video" : "audio");
      }

      setTimeout(() => {
        resultAnchorRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
        });
      }, 60);
    } catch {
      setResult(null);
      setErrorState({
        errorCode: "EXTRACTION_FAILED",
        messageId: "Koneksi ke server SaveYours terganggu.",
        messageEn: "Could not reach the SaveYours resolver.",
        hintId:
          "Periksa koneksi internet Anda lalu coba klik Ambil video sekali lagi.",
        hintEn: "Check your network connection and try fetching again.",
      });
    } finally {
      setIsLoading(false);
    }
  }

  async function handleLoadMoreProfileVideos() {
    if (!result || result.resultType !== "profile" || isLoadingMore) return;
    setIsLoadingMore(true);
    try {
      const nextPage = result.page + 1;
      const res = await fetch("/api/v1/resolve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: result.profileUrl,
          page: nextPage,
          pageSize: result.pageSize,
        }),
      });
      if (!res.ok) return;
      const nextData = (await res.json()) as ResolveResult;
      if (nextData.resultType !== "profile") return;

      setResult((prev) => {
        if (!prev || prev.resultType !== "profile") return prev;
        const existingIds = new Set(prev.videos.map((v) => v.id));
        const merged = [
          ...prev.videos,
          ...nextData.videos.filter((v) => !existingIds.has(v.id)),
        ];
        return {
          ...prev,
          page: nextData.page,
          hasMore: nextData.hasMore,
          videos: merged,
        };
      });
    } finally {
      setIsLoadingMore(false);
    }
  }

  async function handleQuickDownloadFromProfile(video: ProfileVideoItem) {
    setQuickDownloadingId(video.id);
    setErrorState(null);
    try {
      const res = await fetch("/api/v1/resolve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: video.videoUrl }),
      });
      const data = await res.json();
      if (!res.ok || data.resultType !== "video") {
        setErrorState(data as ResolveErrorResponse);
        return;
      }

      const resolved = data as ResolveVideoResult;
      const bestFormat =
        resolved.formats.find((f) => f.kind === "video" && f.recommended) ||
        resolved.formats.find((f) => f.kind === "video") ||
        resolved.formats[0];

      if (!bestFormat) {
        setSelectedProfileVideo(resolved);
        return;
      }

      startFileDownload(resolved, bestFormat);
      setQuickDownloadedIds((prev) => ({ ...prev, [video.id]: true }));
    } catch {
      setErrorState({
        errorCode: "EXTRACTION_FAILED",
        messageId: "Gagal menyiapkan berkas video dari profil.",
        messageEn: "Could not prepare this video from the profile.",
        hintId: "Coba klik tombol Format atau muat ulang video tersebut.",
        hintEn: "Try clicking Formats or retry downloading this video.",
      });
    } finally {
      setQuickDownloadingId(null);
    }
  }

  async function handleOpenProfileVideoFormats(video: ProfileVideoItem) {
    setLoadingFormatVideoId(video.id);
    setErrorState(null);
    try {
      const res = await fetch("/api/v1/resolve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: video.videoUrl }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorState(data as ResolveErrorResponse);
        return;
      }

      if (data.resultType === "photos") {
        setSelectedProfileVideo(null);
        setSelectedProfilePhotos(data as ResolvePhotoResult);
        setDownloadedSlides({});
        setZipDownloaded(false);
        setTimeout(() => {
          resultAnchorRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }, 60);
        return;
      }

      if (data.resultType !== "video") {
        setErrorState(data as ResolveErrorResponse);
        return;
      }

      const resolved = data as ResolveVideoResult;
      setSelectedProfilePhotos(null);
      setSelectedProfileVideo(resolved);
      setDownloadedIds({});
      const hasVideo = resolved.formats.some((f) => f.kind === "video");
      setActiveTab(hasVideo ? "video" : "audio");
      setTimeout(() => {
        resultAnchorRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 60);
    } finally {
      setLoadingFormatVideoId(null);
    }
  }

  async function handlePasteClick() {
    setClipboardNotice(null);
    if (!navigator.clipboard?.readText) {
      setClipboardNotice(copy.clipboardDenied);
      inputRef.current?.focus();
      return;
    }
    try {
      const text = await navigator.clipboard.readText();
      if (!text.trim()) {
        inputRef.current?.focus();
        return;
      }
      setUrlInput(text.trim());
      setErrorState(null);
    } catch {
      setClipboardNotice(copy.clipboardDenied);
      inputRef.current?.focus();
    }
  }

  function handleSampleClick(platform: PlatformId) {
    const sampleUrl = getDemoUrl(platform);
    setUrlInput(sampleUrl);
    void handleResolve(sampleUrl);
  }

  function handleProfileSampleClick() {
    setUrlInput(DEMO_TIKTOK_PROFILE_URL);
    void handleResolve(DEMO_TIKTOK_PROFILE_URL);
  }

  function handlePhotoSampleClick() {
    setUrlInput(DEMO_TIKTOK_PHOTO_URL);
    void handleResolve(DEMO_TIKTOK_PHOTO_URL);
  }

  function handleClear() {
    setUrlInput("");
    setResult(null);
    setSelectedProfileVideo(null);
    setSelectedProfilePhotos(null);
    setErrorState(null);
    setClipboardNotice(null);
    inputRef.current?.focus();
  }

  function triggerPhotoSlideDownload(
    photoResult: ResolvePhotoResult,
    slide: PhotoSlideItem
  ) {
    const href = `/api/v1/download?token=${encodeURIComponent(
      slide.downloadToken
    )}`;
    const anchor = document.createElement("a");
    anchor.href = href;
    anchor.download = slide.filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();

    setDownloadedSlides((prev) => ({ ...prev, [slide.index]: true }));
    pushHistory({
      id: `${photoResult.id}_slide_${slide.index}`,
      platform: "tiktok",
      sourceUrl: photoResult.sourceUrl,
      title: photoResult.title,
      author: photoResult.author,
      thumbnailUrl: slide.imageUrl,
      qualityLabel: `Slide ${String(slide.index).padStart(2, "0")}`,
      container: "JPG",
      savedAt: new Date().toLocaleTimeString(
        locale === "id" ? "id-ID" : "en-US",
        { hour: "2-digit", minute: "2-digit" }
      ),
      isDemo: photoResult.isDemo,
    });
  }

  function triggerPhotoZipDownload(photoResult: ResolvePhotoResult) {
    if (!photoResult.zipDownloadToken || !photoResult.zipFilename) return;
    setIsDownloadingZip(true);

    const href = `/api/v1/download-zip?token=${encodeURIComponent(
      photoResult.zipDownloadToken
    )}`;
    const anchor = document.createElement("a");
    anchor.href = href;
    anchor.download = photoResult.zipFilename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();

    pushHistory({
      id: `${photoResult.id}_zip`,
      platform: "tiktok",
      sourceUrl: photoResult.sourceUrl,
      title: photoResult.title,
      author: photoResult.author,
      thumbnailUrl: photoResult.slides[0]?.imageUrl || "/demo/slide-1.svg",
      qualityLabel: `${photoResult.slides.length} Slide`,
      container: "ZIP",
      savedAt: new Date().toLocaleTimeString(
        locale === "id" ? "id-ID" : "en-US",
        { hour: "2-digit", minute: "2-digit" }
      ),
      isDemo: photoResult.isDemo,
    });

    setTimeout(() => {
      setIsDownloadingZip(false);
      setZipDownloaded(true);
    }, 1000);
  }

  function triggerPhotoAudioDownload(photoResult: ResolvePhotoResult) {
    const audio = photoResult.audioFormat;
    if (!audio) return;
    const href = `/api/v1/download?token=${encodeURIComponent(
      audio.downloadToken
    )}`;
    const anchor = document.createElement("a");
    anchor.href = href;
    anchor.download = audio.filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  }

  function startFileDownload(targetVideo: ResolveVideoResult, format: MediaFormat) {
    const downloadHref = `/api/v1/download?token=${encodeURIComponent(
      format.downloadToken
    )}`;

    const anchor = document.createElement("a");
    anchor.href = downloadHref;
    anchor.download = format.filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();

    pushHistory({
      id: `${targetVideo.id}_${format.formatId}`,
      platform: targetVideo.platform,
      sourceUrl: targetVideo.sourceUrl,
      title: targetVideo.title,
      author: targetVideo.author,
      thumbnailUrl: targetVideo.thumbnailUrl,
      qualityLabel: format.qualityLabel,
      container: format.container.toUpperCase(),
      savedAt: new Date().toLocaleTimeString(
        locale === "id" ? "id-ID" : "en-US",
        {
          hour: "2-digit",
          minute: "2-digit",
        }
      ),
      isDemo: targetVideo.isDemo,
    });
  }

  function triggerDownload(targetVideo: ResolveVideoResult, format: MediaFormat) {
    setDownloadingId(format.formatId);
    startFileDownload(targetVideo, format);
    setTimeout(() => {
      setDownloadingId(null);
      setDownloadedIds((prev) => ({ ...prev, [format.formatId]: true }));
    }, 900);
  }

  // The currently active single video or photo result (standalone or chosen from a profile grid)
  const activeVideoResult: ResolveVideoResult | null =
    selectedProfileVideo ||
    (result?.resultType === "video" ? result : null);

  const activePhotoResult: ResolvePhotoResult | null =
    selectedProfilePhotos ||
    (result?.resultType === "photos" ? result : null);

  const activeProfileResult: ResolveProfileResult | null =
    result?.resultType === "profile" ? result : null;

  const videoFormats = useMemo(
    () =>
      activeVideoResult
        ? activeVideoResult.formats.filter((f) => f.kind === "video")
        : [],
    [activeVideoResult]
  );

  const audioFormats = useMemo(
    () =>
      activeVideoResult
        ? activeVideoResult.formats.filter((f) => f.kind === "audio")
        : [],
    [activeVideoResult]
  );

  const visibleFormats = activeTab === "video" ? videoFormats : audioFormats;

  const faqSchema = useMemo(
    () => ({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: copy.faqs.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.a,
        },
      })),
    }),
    [copy.faqs]
  );

  const headline = activeMeta ? activeMeta.title[locale] : copy.homeTitle;
  const subtitle = activeMeta ? activeMeta.subtitle[locale] : copy.homeSubtitle;
  const placeholder = activeMeta
    ? activeMeta.placeholder[locale]
    : copy.homePlaceholder;

  return (
    <div className="min-h-screen flex flex-col overflow-x-clip bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[var(--bg-header)] backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-[1080px] items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-[var(--ink-primary)] font-bold tracking-[-0.02em] text-[17px]"
          >
            <SaveYoursMark className="h-7 w-7 shrink-0" />
            <span>SaveYours</span>
          </Link>

          <nav
            aria-label="Platform downloader"
            className="hidden md:flex items-center gap-1"
          >
            <Link
              href="/"
              className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors duration-150 ${
                !activePlatform
                  ? "bg-[var(--accent-tint)] text-[var(--accent)]"
                  : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
              }`}
            >
              {copy.allPlatformsNav}
            </Link>
            {PLATFORMS.map((pid) => {
              const item = PLATFORM_DATA[pid];
              const isCurrent = activePlatform === pid;
              return (
                <Link
                  key={pid}
                  href={item.slug}
                  className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors duration-150 ${
                    isCurrent
                      ? "bg-[var(--accent-tint)] text-[var(--accent)]"
                      : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
                  }`}
                >
                  <PlatformIcon platform={pid} className="h-3.5 w-3.5" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle locale={locale} />
            <div
              role="group"
              aria-label="Pilih bahasa"
              className="flex items-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-0.5"
            >
              <button
                type="button"
                onClick={() => switchLocale("id")}
                className={`rounded-full px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  locale === "id"
                    ? "bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs"
                    : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                }`}
              >
                ID
              </button>
              <button
                type="button"
                onClick={() => switchLocale("en")}
                className={`rounded-full px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  locale === "en"
                    ? "bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs"
                    : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                }`}
              >
                EN
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Platform Strip */}
        <div className="md:hidden border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 overflow-x-auto">
          <div className="flex items-center gap-1.5 min-w-max">
            <Link
              href="/"
              className={`rounded-full px-3 py-1 text-xs font-medium ${
                !activePlatform
                  ? "bg-[var(--accent-tint)] text-[var(--accent)]"
                  : "text-[var(--ink-secondary)] bg-[var(--bg-canvas)]"
              }`}
            >
              {copy.allPlatformsNav}
            </Link>
            {PLATFORMS.map((pid) => {
              const item = PLATFORM_DATA[pid];
              const isCurrent = activePlatform === pid;
              return (
                <Link
                  key={pid}
                  href={item.slug}
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
                    isCurrent
                      ? "bg-[var(--accent-tint)] text-[var(--accent)]"
                      : "text-[var(--ink-secondary)] bg-[var(--bg-canvas)]"
                  }`}
                >
                  <PlatformIcon platform={pid} className="h-3.5 w-3.5" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Utility Workbench */}
        <section className="mx-auto max-w-[960px] px-4 pt-12 pb-10 sm:px-6 sm:pt-16 sm:pb-12">
          <div className="text-center">
            <h1 className="mx-auto max-w-[20ch] text-[32px] leading-[1.12] font-bold tracking-[-0.03em] text-[var(--ink-primary)] sm:text-[46px]">
              {headline}
            </h1>
            <p className="mx-auto mt-4 max-w-[60ch] text-[15px] leading-[1.6] text-[var(--ink-secondary)] sm:text-[16px]">
              {subtitle}
            </p>
          </div>

          {/* Primary Command Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleResolve();
            }}
            className="mx-auto mt-8 max-w-[820px]"
          >
            <div className="workbench-shadow rounded-[16px] border-[1.5px] border-[var(--border-strong)] bg-[var(--bg-surface)] p-2 transition-colors duration-150 focus-within:border-[var(--accent)] focus-within:ring-4 focus-within:ring-[#0F52FF]/15">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <div className="flex flex-1 items-center gap-2.5 pl-2.5 pr-1">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] transition-colors ${
                      detected?.platform
                        ? "bg-[var(--accent-tint)] text-[var(--accent)]"
                        : "bg-[var(--bg-canvas)] text-[var(--ink-muted)]"
                    }`}
                    title={
                      detected?.isTikTokProfile
                        ? copy.profileBadge
                        : detected?.platform
                        ? `${copy.detectedPrefix}: ${PLATFORM_DATA[detected.platform].name}`
                        : "URL"
                    }
                  >
                    {detected?.isTikTokProfile ? (
                      <UserRound className="h-4 w-4" />
                    ) : detected?.isTikTokPhotoUrl ? (
                      <Images className="h-4 w-4" />
                    ) : detected?.platform ? (
                      <PlatformIcon
                        platform={detected.platform}
                        className="h-4 w-4"
                      />
                    ) : (
                      <Link2 className="h-4 w-4" />
                    )}
                  </div>

                  <input
                    ref={inputRef}
                    type="text"
                    inputMode="url"
                    autoComplete="off"
                    spellCheck={false}
                    aria-label={placeholder}
                    placeholder={placeholder}
                    value={urlInput}
                    onChange={(e) => {
                      setUrlInput(e.target.value);
                      if (errorState) setErrorState(null);
                      if (clipboardNotice) setClipboardNotice(null);
                    }}
                    className="w-full min-w-0 bg-transparent py-2.5 text-[15px] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
                  />

                  {urlInput ? (
                    <button
                      type="button"
                      onClick={handleClear}
                      aria-label={copy.clearBtn}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)] transition-colors cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void handlePasteClick()}
                      className="flex shrink-0 items-center gap-1.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-semibold text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)] transition-colors cursor-pointer"
                    >
                      <ClipboardPaste className="h-3.5 w-3.5" />
                      <span>{copy.pasteBtn}</span>
                    </button>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-[var(--accent-solid)] px-6 text-[15px] font-semibold text-[#FFFFFF] transition-all duration-150 hover:bg-[var(--accent-solid-hover)] active:scale-[0.98] disabled:opacity-65 cursor-pointer"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>{copy.fetchingBtn}</span>
                    </>
                  ) : (
                    <>
                      <Download className="h-4 w-4" />
                      <span>{copy.fetchBtn}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>

          {clipboardNotice && (
            <p className="mt-2.5 text-center text-xs text-[var(--ink-secondary)]">
              {clipboardNotice}
            </p>
          )}

          {/* Sample quick-test chips */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <span className="text-xs font-medium text-[var(--ink-muted)]">
              {copy.trySamples}
            </span>
            <button
              type="button"
              onClick={handleProfileSampleClick}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-border)] bg-[var(--accent-tint)] px-3 py-1 text-xs font-semibold text-[var(--accent)] transition-colors hover:bg-[var(--accent-tint-hover)] disabled:opacity-50 cursor-pointer"
            >
              <UserRound className="h-3.5 w-3.5" />
              <span>{copy.profileSampleChip}</span>
            </button>
            <button
              type="button"
              onClick={handlePhotoSampleClick}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-border)] bg-[var(--accent-tint)] px-3 py-1 text-xs font-semibold text-[var(--accent)] transition-colors hover:bg-[var(--accent-tint-hover)] disabled:opacity-50 cursor-pointer"
            >
              <Images className="h-3.5 w-3.5" />
              <span>{copy.photoSampleChip}</span>
            </button>
            {PLATFORMS.map((pid) => (
              <button
                key={pid}
                type="button"
                onClick={() => handleSampleClick(pid)}
                disabled={isLoading}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-medium text-[var(--ink-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] disabled:opacity-50 cursor-pointer"
              >
                <PlatformIcon platform={pid} className="h-3.5 w-3.5" />
                <span>{PLATFORM_DATA[pid].sampleLabel[locale]}</span>
              </button>
            ))}
          </div>

          {/* Dynamic Result Stage */}
          <div ref={resultAnchorRef} className="mt-8 scroll-mt-32">
            {/* Loading Skeleton */}
            {isLoading && (
              <div
                aria-live="polite"
                className="panel-shadow rounded-[16px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6"
              >
                {detected?.isTikTokProfile ? (
                  <div>
                    <div className="flex items-center justify-between gap-3 pb-4 border-b border-[var(--border-subtle)]">
                      <div className="h-6 w-48 animate-pulse rounded bg-[var(--bg-subtle)]" />
                      <div className="h-6 w-28 animate-pulse rounded-full bg-[var(--bg-subtle)]" />
                    </div>
                    <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
                      {Array.from({ length: 6 }).map((_, idx) => (
                        <div key={idx} className="flex flex-col gap-2.5">
                          <div className="aspect-[3/4] w-full animate-pulse rounded-[10px] bg-[var(--bg-subtle)]" />
                          <div className="h-3.5 w-4/5 animate-pulse rounded bg-[var(--bg-subtle)]" />
                          <div className="h-9 w-full animate-pulse rounded-full bg-[var(--bg-subtle)]" />
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="grid gap-6 md:grid-cols-[256px_1fr]">
                    <div>
                      <div className="aspect-video w-full animate-pulse rounded-[10px] bg-[var(--bg-subtle)]" />
                      <div className="mt-3.5 h-4 w-4/5 animate-pulse rounded bg-[var(--bg-subtle)]" />
                      <div className="mt-2 h-3.5 w-2/5 animate-pulse rounded bg-[var(--bg-subtle)]" />
                    </div>
                    <div className="flex flex-col gap-3">
                      <div className="h-9 w-44 animate-pulse rounded-[10px] bg-[var(--bg-subtle)]" />
                      <div className="h-14 w-full animate-pulse rounded-[10px] bg-[var(--bg-subtle)]" />
                      <div className="h-14 w-full animate-pulse rounded-[10px] bg-[var(--bg-subtle)]" />
                      <div className="h-14 w-full animate-pulse rounded-[10px] bg-[var(--bg-subtle)]" />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Specific Inline Error Callout */}
            {!isLoading && errorState && (
              <div
                role="alert"
                className="animate-result-reveal rounded-[16px] border border-[var(--status-error-border)] bg-[var(--status-error-bg)] p-5 text-[var(--status-error-fg)]"
              >
                <div className="flex items-start gap-3">
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-[15px] font-semibold leading-snug">
                      {locale === "id"
                        ? errorState.messageId
                        : errorState.messageEn}
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--status-error-body)]">
                      {locale === "id" ? errorState.hintId : errorState.hintEn}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Single Video Format Picker */}
            {!isLoading && activeVideoResult && (
              <div className="animate-result-reveal panel-shadow mb-6 overflow-hidden rounded-[16px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
                {activeVideoResult.isDemo && (
                  <div className="flex items-center gap-2 border-b border-[var(--accent-border)] bg-[var(--accent-tint)] px-5 py-2.5 text-xs font-medium text-[var(--accent)]">
                    <Info className="h-3.5 w-3.5 shrink-0" />
                    <span>{copy.demoBanner}</span>
                  </div>
                )}

                {selectedProfileVideo && (
                  <div className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-5 py-2.5">
                    <span className="text-xs font-semibold text-[var(--ink-secondary)]">
                      {copy.profileBadge}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedProfileVideo(null)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-semibold text-[var(--ink-primary)] hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                      <span>{copy.profileBackToGrid}</span>
                    </button>
                  </div>
                )}

                <div className="grid gap-6 p-5 sm:p-6 md:grid-cols-[256px_1fr]">
                  {/* Left Column: Media Preview */}
                  <div className="flex flex-col">
                    <div className="relative aspect-video w-full overflow-hidden rounded-[10px] border border-[var(--border-hairline)] bg-[#101828]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={activeVideoResult.thumbnailUrl}
                        alt={activeVideoResult.title}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                      <span className="font-tabular absolute right-2 bottom-2 rounded-[6px] bg-[#101828]/85 px-2 py-0.5 text-xs font-medium text-[#FFFFFF]">
                        {activeVideoResult.durationLabel}
                      </span>
                    </div>

                    <div className="mt-3.5 flex items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-2.5 py-0.5 text-xs font-semibold text-[var(--ink-primary)]">
                        <PlatformIcon
                          platform={activeVideoResult.platform}
                          className="h-3.5 w-3.5 text-[var(--accent)]"
                        />
                        <span>{PLATFORM_DATA[activeVideoResult.platform].name}</span>
                      </span>
                      <span className="truncate text-xs font-medium text-[var(--ink-secondary)]">
                        {activeVideoResult.author}
                      </span>
                    </div>

                    <h2 className="mt-2 line-clamp-2 text-[15px] font-semibold leading-snug text-[var(--ink-primary)]">
                      {activeVideoResult.title}
                    </h2>

                    <div className="mt-4 flex items-center gap-3 pt-2 border-t border-[var(--border-subtle)]">
                      {!selectedProfileVideo && (
                        <button
                          type="button"
                          onClick={handleClear}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          <span>{copy.resetResult}</span>
                        </button>
                      )}
                      {!activeVideoResult.isDemo && (
                        <a
                          href={activeVideoResult.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--accent)]"
                        >
                          <ExternalLink className="h-3 w-3" />
                          <span>Sumber</span>
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Right Column: Format Picker */}
                  <div className="flex flex-col">
                    <div className="flex items-center justify-between gap-3">
                      <div
                        role="tablist"
                        aria-label="Format media"
                        className="inline-flex rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-1"
                      >
                        <button
                          type="button"
                          role="tab"
                          aria-selected={activeTab === "video"}
                          onClick={() => setActiveTab("video")}
                          disabled={videoFormats.length === 0}
                          className={`inline-flex items-center gap-1.5 rounded-[8px] px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-40 ${
                            activeTab === "video"
                              ? "bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs"
                              : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                          }`}
                        >
                          <Film className="h-3.5 w-3.5" />
                          <span>
                            {copy.tabVideo} ({videoFormats.length})
                          </span>
                        </button>
                        <button
                          type="button"
                          role="tab"
                          aria-selected={activeTab === "audio"}
                          onClick={() => setActiveTab("audio")}
                          disabled={audioFormats.length === 0}
                          className={`inline-flex items-center gap-1.5 rounded-[8px] px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-40 ${
                            activeTab === "audio"
                              ? "bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs"
                              : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                          }`}
                        >
                          <Music2 className="h-3.5 w-3.5" />
                          <span>
                            {copy.tabAudio} ({audioFormats.length})
                          </span>
                        </button>
                      </div>
                    </div>

                    {activeVideoResult.notice && (
                      <div className="mt-3 rounded-[10px] border border-[var(--status-warn-border)] bg-[var(--status-warn-bg)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--status-warn-fg)]">
                        {activeVideoResult.notice}
                      </div>
                    )}

                    <div className="mt-3.5 divide-y divide-[var(--border-subtle)] rounded-[10px] border border-[var(--border-hairline)]">
                      {visibleFormats.length === 0 ? (
                        <div className="p-4 text-sm text-[var(--ink-secondary)]">
                          {copy.noFormatsNote}
                        </div>
                      ) : (
                        visibleFormats.map((fmt) => {
                          const isBusy = downloadingId === fmt.formatId;
                          const isDone = Boolean(downloadedIds[fmt.formatId]);
                          return (
                            <div
                              key={fmt.formatId}
                              className="flex flex-col gap-2.5 px-4 py-3 transition-colors hover:bg-[var(--bg-canvas)] sm:flex-row sm:items-center sm:justify-between sm:gap-3"
                            >
                              <div className="flex min-w-0 flex-wrap items-center gap-2">
                                <span className="font-tabular whitespace-nowrap text-sm font-semibold text-[var(--ink-primary)]">
                                  {fmt.qualityLabel}
                                </span>
                                <span className="font-tabular shrink-0 rounded-[6px] bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--ink-secondary)] uppercase">
                                  {fmt.container}
                                </span>
                                {fmt.note && (
                                  <span
                                    className={`whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                      fmt.recommended
                                        ? "bg-[var(--accent-tint)] text-[var(--accent)]"
                                        : "bg-[var(--bg-canvas)] text-[var(--ink-secondary)] border border-[var(--border-hairline)]"
                                    }`}
                                  >
                                    {fmt.note}
                                  </span>
                                )}
                                {fmt.requiresMuxing && (
                                  <span className="whitespace-nowrap rounded-full border border-[var(--border-hairline)] px-2 py-0.5 text-[11px] font-medium text-[var(--ink-secondary)]">
                                    {copy.muxBadge}
                                  </span>
                                )}
                              </div>

                              <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                                <span className="font-tabular whitespace-nowrap text-xs font-medium text-[var(--ink-muted)]">
                                  {fmt.fileSizeLabel}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    triggerDownload(activeVideoResult, fmt)
                                  }
                                  disabled={isBusy}
                                  className={`inline-flex h-9 min-w-[96px] shrink-0 items-center justify-center gap-1.5 rounded-full px-4 text-xs font-semibold transition-all duration-150 active:scale-[0.97] cursor-pointer ${
                                    isDone
                                      ? "bg-[var(--status-success-bg)] text-[var(--status-success-fg)] border border-[var(--status-success-border)]"
                                      : fmt.recommended
                                      ? "bg-[var(--accent-solid)] text-[#FFFFFF] hover:bg-[var(--accent-solid-hover)]"
                                      : "border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                                  }`}
                                >
                                  {isBusy ? (
                                    <>
                                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                      <span>{copy.downloadingBtn}</span>
                                    </>
                                  ) : isDone ? (
                                    <>
                                      <Check className="h-3.5 w-3.5" />
                                      <span>{copy.downloadedBtn}</span>
                                    </>
                                  ) : (
                                    <>
                                      <Download className="h-3.5 w-3.5" />
                                      <span>{copy.downloadBtn}</span>
                                    </>
                                  )}
                                </button>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TikTok Photo & Slideshow Gallery Panel */}
            {!isLoading && activePhotoResult && (
              <div className="animate-result-reveal panel-shadow mb-6 overflow-hidden rounded-[16px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
                {activePhotoResult.isDemo && (
                  <div className="flex items-center gap-2 border-b border-[var(--accent-border)] bg-[var(--accent-tint)] px-5 py-2.5 text-xs font-medium text-[var(--accent)]">
                    <Info className="h-3.5 w-3.5 shrink-0" />
                    <span>{copy.demoBanner}</span>
                  </div>
                )}

                {selectedProfilePhotos && (
                  <div className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-5 py-2.5">
                    <span className="text-xs font-semibold text-[var(--ink-secondary)]">
                      {copy.profileBadge}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedProfilePhotos(null)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-semibold text-[var(--ink-primary)] hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                      <span>{copy.profileBackToGrid}</span>
                    </button>
                  </div>
                )}

                {/* Photo Post Header + Bulk ZIP & Audio Actions */}
                <div className="flex flex-col gap-4 border-b border-[var(--border-subtle)] px-5 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-tint)] px-2.5 py-0.5 text-xs font-semibold text-[var(--accent)]">
                        <Images className="h-3.5 w-3.5" />
                        <span className="font-tabular">
                          {activePhotoResult.slides.length === 1
                            ? copy.photoSingleLabel
                            : `${activePhotoResult.slides.length} ${copy.photoSlidesSuffix}`}
                        </span>
                      </span>
                      <span className="text-xs font-semibold text-[var(--ink-secondary)]">
                        {activePhotoResult.author}
                      </span>
                    </div>
                    <h2 className="mt-2 line-clamp-2 text-[16px] font-bold leading-snug text-[var(--ink-primary)]">
                      {activePhotoResult.title}
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    {activePhotoResult.zipDownloadToken && (
                      <button
                        type="button"
                        onClick={() =>
                          triggerPhotoZipDownload(activePhotoResult)
                        }
                        disabled={isDownloadingZip}
                        className={`inline-flex h-10 items-center justify-center gap-2 rounded-full px-5 text-xs font-semibold transition-all duration-150 active:scale-[0.98] cursor-pointer ${
                          zipDownloaded
                            ? "bg-[var(--status-success-bg)] text-[var(--status-success-fg)] border border-[var(--status-success-border)]"
                            : "bg-[var(--accent-solid)] text-[#FFFFFF] hover:bg-[var(--accent-solid-hover)]"
                        }`}
                      >
                        {isDownloadingZip ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            <span>{copy.photoZipPreparing}</span>
                          </>
                        ) : zipDownloaded ? (
                          <>
                            <Check className="h-4 w-4" />
                            <span>{copy.photoZipDone}</span>
                          </>
                        ) : (
                          <>
                            <FolderArchive className="h-4 w-4" />
                            <span>{copy.photoDownloadAllZip}</span>
                          </>
                        )}
                      </button>
                    )}

                    {activePhotoResult.audioFormat && (
                      <button
                        type="button"
                        onClick={() =>
                          triggerPhotoAudioDownload(activePhotoResult)
                        }
                        className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 text-xs font-semibold text-[var(--ink-primary)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer"
                      >
                        <Music2 className="h-3.5 w-3.5" />
                        <span>{copy.photoDownloadAudio}</span>
                      </button>
                    )}

                    {!selectedProfilePhotos && (
                      <button
                        type="button"
                        onClick={handleClear}
                        className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 text-xs font-semibold text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>{copy.resetResult}</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Photo Slides Grid */}
                <div className="p-5 sm:p-6">
                  <div
                    className={`grid gap-4 ${
                      activePhotoResult.slides.length === 1
                        ? "mx-auto max-w-[340px] grid-cols-1"
                        : activePhotoResult.slides.length === 2
                        ? "grid-cols-1 min-[480px]:grid-cols-2"
                        : "grid-cols-1 min-[460px]:grid-cols-2 md:grid-cols-3"
                    }`}
                  >
                    {activePhotoResult.slides.map((slide) => {
                      const isSaved = Boolean(downloadedSlides[slide.index]);
                      return (
                        <article
                          key={slide.index}
                          className="flex flex-col overflow-hidden rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]"
                        >
                          <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#101828]">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={slide.imageUrl}
                              alt={`${activePhotoResult.title} — Slide ${slide.index}`}
                              referrerPolicy="no-referrer"
                              loading="lazy"
                              className="h-full w-full object-cover"
                            />
                            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-[#101828]/85 via-[#101828]/30 to-transparent px-2.5 pt-8 pb-2.5 text-[11px] font-medium text-[#FFFFFF]">
                              <span className="font-tabular rounded-[6px] bg-[#0F52FF] px-2 py-0.5 font-semibold">
                                {String(slide.index).padStart(2, "0")}
                              </span>
                              <span className="font-tabular rounded-[6px] bg-[#101828]/80 px-1.5 py-0.5">
                                {slide.resolutionLabel}
                              </span>
                            </div>
                          </div>

                          <div className="p-3">
                            <button
                              type="button"
                              onClick={() =>
                                triggerPhotoSlideDownload(
                                  activePhotoResult,
                                  slide
                                )
                              }
                              className={`inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-full px-4 text-xs font-semibold transition-all duration-150 active:scale-[0.98] cursor-pointer ${
                                isSaved
                                  ? "bg-[var(--status-success-bg)] text-[var(--status-success-fg)] border border-[var(--status-success-border)]"
                                  : activePhotoResult.slides.length === 1
                                  ? "bg-[var(--accent-solid)] text-[#FFFFFF] hover:bg-[var(--accent-solid-hover)]"
                                  : "border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                              }`}
                            >
                              {isSaved ? (
                                <>
                                  <Check className="h-3.5 w-3.5" />
                                  <span>{copy.downloadedBtn}</span>
                                </>
                              ) : (
                                <>
                                  <Download className="h-3.5 w-3.5" />
                                  <span>{copy.photoDownloadOne}</span>
                                </>
                              )}
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* TikTok Profile Video Gallery */}
            {!isLoading && activeProfileResult && (
              <div className="animate-result-reveal panel-shadow overflow-hidden rounded-[16px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
                {activeProfileResult.isDemo && (
                  <div className="flex items-center gap-2 border-b border-[var(--accent-border)] bg-[var(--accent-tint)] px-5 py-2.5 text-xs font-medium text-[var(--accent)]">
                    <Info className="h-3.5 w-3.5 shrink-0" />
                    <span>{copy.demoBanner}</span>
                  </div>
                )}

                {/* Profile Header Bar */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] px-5 py-4 sm:px-6">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] bg-[var(--accent-tint)] text-[var(--accent)]">
                      <PlatformIcon platform="tiktok" className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="truncate text-[17px] font-bold text-[var(--ink-primary)]">
                          {activeProfileResult.displayName}
                        </h2>
                        <span className="font-tabular rounded-full bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-2.5 py-0.5 text-xs font-medium text-[var(--ink-secondary)]">
                          {activeProfileResult.username}
                        </span>
                      </div>
                      <p className="font-tabular mt-0.5 text-xs text-[var(--ink-muted)]">
                        {activeProfileResult.videos.length}{" "}
                        {copy.profileLoadedCount}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    {!activeProfileResult.isDemo && (
                      <a
                        href={activeProfileResult.profileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-semibold text-[var(--ink-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>{copy.profileOpenTikTok}</span>
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={handleClear}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-1.5 text-xs font-semibold text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>{copy.resetResult}</span>
                    </button>
                  </div>
                </div>

                {/* Responsive Video Grid */}
                <div className="p-5 sm:p-6">
                  <div className="grid grid-cols-1 gap-4 min-[460px]:grid-cols-2 md:grid-cols-3">
                    {activeProfileResult.videos.map((video) => {
                      const isQuickBusy = quickDownloadingId === video.id;
                      const isQuickDone = Boolean(quickDownloadedIds[video.id]);
                      const isFormatBusy = loadingFormatVideoId === video.id;

                      return (
                        <article
                          key={video.id}
                          className="flex flex-col overflow-hidden rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]"
                        >
                          <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#101828]">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={video.thumbnailUrl}
                              alt={video.title}
                              referrerPolicy="no-referrer"
                              loading="lazy"
                              className="h-full w-full object-cover"
                            />
                            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-[#101828]/85 via-[#101828]/35 to-transparent px-2.5 pt-8 pb-2.5 text-[11px] font-medium text-[#FFFFFF]">
                              <span className="font-tabular inline-flex items-center gap-1">
                                <Eye className="h-3 w-3" />
                                {video.viewCountLabel}
                              </span>
                              <span className="font-tabular inline-flex items-center gap-1 rounded-[6px] bg-[#101828]/80 px-1.5 py-0.5">
                                {video.mediaKind === "photo" && (
                                  <Images className="h-3 w-3" />
                                )}
                                {video.durationLabel}
                              </span>
                            </div>
                          </div>

                          <div className="flex flex-1 flex-col justify-between p-3.5">
                            <p className="line-clamp-2 text-[13px] font-semibold leading-snug text-[var(--ink-primary)]">
                              {video.title || copy.profileNoCaption}
                            </p>

                            <div className="mt-3.5 flex items-center gap-2">
                              {video.mediaKind === "photo" ? (
                                <button
                                  type="button"
                                  onClick={() =>
                                    void handleOpenProfileVideoFormats(video)
                                  }
                                  disabled={isFormatBusy}
                                  className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full bg-[var(--accent-solid)] px-3 text-xs font-semibold text-[#FFFFFF] transition-all duration-150 hover:bg-[var(--accent-solid-hover)] active:scale-[0.98] cursor-pointer"
                                >
                                  {isFormatBusy ? (
                                    <>
                                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                      <span>{copy.fetchingBtn}</span>
                                    </>
                                  ) : (
                                    <>
                                      <Images className="h-3.5 w-3.5" />
                                      <span>{copy.profileViewPhotos}</span>
                                    </>
                                  )}
                                </button>
                              ) : (
                                <>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      void handleQuickDownloadFromProfile(video)
                                    }
                                    disabled={isQuickBusy}
                                    className={`inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-all duration-150 active:scale-[0.98] cursor-pointer ${
                                      isQuickDone
                                        ? "bg-[var(--status-success-bg)] text-[var(--status-success-fg)] border border-[var(--status-success-border)]"
                                        : "bg-[var(--accent-solid)] text-[#FFFFFF] hover:bg-[var(--accent-solid-hover)]"
                                    }`}
                                  >
                                    {isQuickBusy ? (
                                      <>
                                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                        <span>{copy.downloadingBtn}</span>
                                      </>
                                    ) : isQuickDone ? (
                                      <>
                                        <Check className="h-3.5 w-3.5" />
                                        <span>{copy.downloadedBtn}</span>
                                      </>
                                    ) : (
                                      <>
                                        <Download className="h-3.5 w-3.5" />
                                        <span>{copy.profileQuickDownload}</span>
                                      </>
                                    )}
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() =>
                                      void handleOpenProfileVideoFormats(video)
                                    }
                                    disabled={isFormatBusy}
                                    title={copy.profileFormatsBtn}
                                    className="inline-flex h-9 shrink-0 items-center justify-center gap-1 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 text-xs font-semibold text-[var(--ink-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer"
                                  >
                                    {isFormatBusy ? (
                                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                    ) : (
                                      <SlidersHorizontal className="h-3.5 w-3.5" />
                                    )}
                                    <span>{copy.profileFormatsBtn}</span>
                                  </button>
                                </>
                              )}
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>

                  {/* Pagination Load More */}
                  {activeProfileResult.hasMore && (
                    <div className="mt-6 flex justify-center">
                      <button
                        type="button"
                        onClick={() => void handleLoadMoreProfileVideos()}
                        disabled={isLoadingMore}
                        className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-6 text-sm font-semibold text-[var(--ink-primary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] disabled:opacity-60 cursor-pointer"
                      >
                        {isLoadingMore ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            <span>{copy.profileLoadingMore}</span>
                          </>
                        ) : (
                          <span>{copy.profileLoadMore}</span>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Clearly Labeled Non-Intrusive Ad Slot */}
        <section
          aria-label={copy.adLabel}
          className="mx-auto max-w-[1080px] px-4 pb-12 sm:px-6"
        >
          <AdSlot
            variant="banner"
            label={copy.adLabel}
            description={copy.adDesc}
          />
        </section>

        {/* Architectural 2x2 Platform Capability Matrix */}
        <section className="mx-auto max-w-[1080px] px-4 py-12 sm:px-6">
          <div className="max-w-[60ch]">
            <h2 className="text-[24px] font-bold tracking-[-0.02em] text-[var(--ink-primary)] sm:text-[28px]">
              {copy.platformsHeading}
            </h2>
            <p className="mt-2 text-[15px] leading-relaxed text-[var(--ink-secondary)]">
              {copy.platformsSub}
            </p>
          </div>

          <div className="mt-6 overflow-hidden rounded-[16px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
            <div className="grid divide-y divide-[var(--border-hairline)] md:grid-cols-2 md:divide-y-0">
              {PLATFORMS.map((pid, idx) => {
                const p = PLATFORM_DATA[pid];
                const borderClasses =
                  idx === 0
                    ? "md:border-r md:border-b border-[var(--border-hairline)]"
                    : idx === 1
                    ? "md:border-b border-[var(--border-hairline)]"
                    : idx === 2
                    ? "md:border-r border-[var(--border-hairline)]"
                    : "";
                return (
                  <div
                    key={pid}
                    className={`flex flex-col justify-between p-6 ${borderClasses}`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-[var(--ink-primary)]">
                            <PlatformIcon platform={pid} className="h-4 w-4" />
                          </span>
                          <h3 className="text-[17px] font-bold text-[var(--ink-primary)]">
                            {p.name}
                          </h3>
                          {pid === "whatsapp" && (
                            <span className="rounded-full bg-[var(--accent-tint)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent)]">
                              Channel Beta
                            </span>
                          )}
                        </div>
                        <Link
                          href={p.slug}
                          className="text-xs font-semibold text-[var(--accent)] hover:underline underline-offset-4"
                        >
                          {locale === "id" ? "Buka halaman" : "Open page"}
                        </Link>
                      </div>

                      <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
                        {p.capabilities[locale]}
                      </p>
                    </div>

                    <dl className="mt-5 grid gap-2.5 border-t border-[var(--border-subtle)] pt-4 text-xs">
                      <div className="flex flex-col sm:flex-row sm:gap-3">
                        <dt className="w-20 shrink-0 font-semibold text-[var(--ink-primary)]">
                          {copy.formatCol}
                        </dt>
                        <dd className="text-[var(--ink-secondary)]">
                          {p.formatsSummary[locale]}
                        </dd>
                      </div>
                      <div className="flex flex-col sm:flex-row sm:gap-3">
                        <dt className="w-20 shrink-0 font-semibold text-[var(--ink-primary)]">
                          {copy.noteCol}
                        </dt>
                        <dd className="text-[var(--ink-muted)]">
                          {p.limitation[locale]}
                        </dd>
                      </div>
                    </dl>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Sequential 3-Step Guide */}
        <section className="border-y border-[var(--border-hairline)] bg-[var(--bg-surface)]">
          <div className="mx-auto max-w-[1080px] px-4 py-14 sm:px-6">
            <h2 className="text-[24px] font-bold tracking-[-0.02em] text-[var(--ink-primary)] sm:text-[28px]">
              {copy.stepsHeading}
            </h2>
            <ol className="mt-8 grid gap-8 md:grid-cols-3">
              {copy.steps.map((step) => (
                <li key={step.num} className="flex flex-col">
                  <span className="font-tabular flex h-8 w-8 items-center justify-center rounded-full bg-[var(--accent-tint)] text-sm font-semibold text-[var(--accent)]">
                    {step.num}
                  </span>
                  <h3 className="mt-4 text-[16px] font-bold text-[var(--ink-primary)]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                    {step.body}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Local Device Download History */}
        <section className="mx-auto max-w-[1080px] px-4 py-14 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-[22px] font-bold tracking-[-0.02em] text-[var(--ink-primary)]">
                {copy.historyHeading}
              </h2>
              <p className="mt-1 text-sm text-[var(--ink-secondary)]">
                {copy.historySub}
              </p>
            </div>
            {history.length > 0 && (
              <button
                type="button"
                onClick={clearHistory}
                className="inline-flex items-center gap-1.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--ink-secondary)] hover:border-[var(--status-error-fg)] hover:text-[var(--status-error-fg)] transition-colors cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>{copy.historyClear}</span>
              </button>
            )}
          </div>

          <div className="mt-5 rounded-[16px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
            {history.length === 0 ? (
              <div className="flex items-center gap-3 p-6 text-sm text-[var(--ink-muted)]">
                <Clock className="h-4 w-4 shrink-0" />
                <span>{copy.historyEmpty}</span>
              </div>
            ) : (
              <ul className="divide-y divide-[var(--border-subtle)]">
                {history.map((item) => (
                  <li
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5"
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-[var(--ink-primary)]">
                        <PlatformIcon
                          platform={item.platform}
                          className="h-4 w-4"
                        />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[var(--ink-primary)]">
                          {item.title}
                        </p>
                        <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-[var(--ink-muted)]">
                          <span>{PLATFORM_DATA[item.platform].name}</span>
                          <span className="font-tabular rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[11px] text-[var(--ink-secondary)]">
                            {item.qualityLabel} {item.container}
                          </span>
                          <span className="font-tabular">{item.savedAt}</span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setUrlInput(item.sourceUrl);
                        void handleResolve(item.sourceUrl);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="rounded-full border border-[var(--border-hairline)] px-3.5 py-1.5 text-xs font-semibold text-[var(--ink-primary)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer"
                    >
                      {copy.historyReuse}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* FAQ Accordion */}
        <section className="mx-auto max-w-[1080px] px-4 pb-16 sm:px-6">
          <h2 className="text-[24px] font-bold tracking-[-0.02em] text-[var(--ink-primary)]">
            {copy.faqHeading}
          </h2>
          <div className="mt-5 divide-y divide-[var(--border-hairline)] rounded-[16px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
            {copy.faqs.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={faq.q}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-[15px] font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-canvas)] transition-colors cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[var(--ink-muted)] transition-transform duration-150 ${
                        isOpen ? "rotate-180 text-[var(--accent)]" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm leading-relaxed text-[var(--ink-secondary)] max-w-[72ch]">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Dismissible Mobile Sticky Bottom Ad Bar */}
      {showMobileAd && (
        <div className="fixed inset-x-0 bottom-0 z-20 flex items-center justify-between gap-3 border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2.5 sm:hidden">
          <AdSlot variant="mobile-sticky" label={locale === "id" ? "Iklan" : "Ad"} />
          <button
            type="button"
            onClick={() => setShowMobileAd(false)}
            aria-label="Tutup banner iklan"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Grounded Legal Footer */}
      <footer className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] pb-16 sm:pb-0">
        <div className="mx-auto max-w-[1080px] px-4 py-10 sm:px-6">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-start">
            <div className="max-w-[54ch]">
              <div className="flex items-center gap-2 font-bold text-[var(--ink-primary)]">
                <SaveYoursMark className="h-6 w-6" />
                <span>SaveYours</span>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-[var(--ink-muted)]">
                {copy.footerDisclaimer}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-5 text-xs font-semibold text-[var(--ink-secondary)]">
              <Link href="/terms" className="hover:text-[var(--accent)]">
                {copy.footerTerms}
              </Link>
              <Link href="/privacy" className="hover:text-[var(--accent)]">
                {copy.footerPrivacy}
              </Link>
              <Link href="/dmca" className="hover:text-[var(--accent)]">
                {copy.footerDmca}
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
