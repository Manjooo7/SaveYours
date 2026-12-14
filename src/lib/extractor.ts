import { execFile } from "child_process";
import path from "path";
import { promisify } from "util";
import {
  DEMO_TIKTOK_PHOTO_URL,
  DEMO_TIKTOK_PROFILE_URL,
  detectLink,
  formatBytes,
  formatCompactCount,
  formatDuration,
  sanitizeFilename,
} from "./platform";
import { signDownloadToken, signZipToken } from "./download-token";
import type {
  MediaFormat,
  PhotoSlideItem,
  PlatformId,
  ProfileVideoItem,
  ResolveErrorResponse,
  ResolvePhotoResult,
  ResolveProfileResult,
  ResolveResult,
  ResolveVideoResult,
} from "./types";

const execFileAsync = promisify(execFile);

interface DemoFixture {
  platform: PlatformId;
  sourceUrl: string;
  title: string;
  author: string;
  durationSeconds: number;
  thumbnailUrl: string;
  formats: Array<{
    formatId: string;
    kind: "video" | "audio";
    container: "mp4" | "mp3" | "m4a";
    qualityLabel: string;
    note?: string;
    fileSizeLabel: string;
    recommended?: boolean;
    requiresMuxing?: boolean;
  }>;
}

const DEMO_FIXTURES: Record<PlatformId, DemoFixture> = {
  tiktok: {
    platform: "tiktok",
    sourceUrl: "https://vt.tiktok.com/saveyours-demo-jakarta/",
    title: "Sinematografi HP 60 Detik di Sudirman Jakarta Saat Senja",
    author: "@studiokreatif.id",
    durationSeconds: 58,
    thumbnailUrl: "/demo/thumb-tiktok.svg",
    formats: [
      {
        formatId: "tt-1080-nowm",
        kind: "video",
        container: "mp4",
        qualityLabel: "1080p HD",
        note: "Tanpa Watermark",
        fileSizeLabel: "14.8 MB",
        recommended: true,
      },
      {
        formatId: "tt-720-nowm",
        kind: "video",
        container: "mp4",
        qualityLabel: "720p SD",
        note: "Tanpa Watermark",
        fileSizeLabel: "8.2 MB",
      },
      {
        formatId: "tt-720-wm",
        kind: "video",
        container: "mp4",
        qualityLabel: "720p Original",
        note: "Dengan Watermark",
        fileSizeLabel: "9.1 MB",
      },
      {
        formatId: "tt-mp3",
        kind: "audio",
        container: "mp3",
        qualityLabel: "192 kbps",
        note: "Audio Asli",
        fileSizeLabel: "1.4 MB",
        recommended: true,
      },
    ],
  },
  instagram: {
    platform: "instagram",
    sourceUrl: "https://www.instagram.com/reel/saveyours-demo-coffee/",
    title: "Racikan Kopi Susu Gula Aren Rumahan Pakai Moka Pot",
    author: "@seduhpagi.co",
    durationSeconds: 42,
    thumbnailUrl: "/demo/thumb-instagram.svg",
    formats: [
      {
        formatId: "ig-1080",
        kind: "video",
        container: "mp4",
        qualityLabel: "1080p Full HD",
        note: "Reels MP4",
        fileSizeLabel: "11.6 MB",
        recommended: true,
      },
      {
        formatId: "ig-720",
        kind: "video",
        container: "mp4",
        qualityLabel: "720p HD",
        note: "Hemat Kuota",
        fileSizeLabel: "6.4 MB",
      },
      {
        formatId: "ig-mp3",
        kind: "audio",
        container: "mp3",
        qualityLabel: "128 kbps",
        note: "Ekstrak Audio",
        fileSizeLabel: "0.9 MB",
        recommended: true,
      },
    ],
  },
  youtube: {
    platform: "youtube",
    sourceUrl: "https://youtu.be/saveyours-demo-studio",
    title: "Panduan Pencahayaan Desk Setup Minimalis untuk Kerja dan Konten",
    author: "Ruang Kerja Nusantara",
    durationSeconds: 486,
    thumbnailUrl: "/demo/thumb-youtube.svg",
    formats: [
      {
        formatId: "yt-1080",
        kind: "video",
        container: "mp4",
        qualityLabel: "1080p Full HD",
        note: "Video + Audio Muxed",
        fileSizeLabel: "64.2 MB",
        recommended: true,
        requiresMuxing: true,
      },
      {
        formatId: "yt-720",
        kind: "video",
        container: "mp4",
        qualityLabel: "720p HD",
        note: "Stream Langsung",
        fileSizeLabel: "32.5 MB",
      },
      {
        formatId: "yt-360",
        kind: "video",
        container: "mp4",
        qualityLabel: "360p Cepat",
        note: "Hemat Kuota",
        fileSizeLabel: "14.1 MB",
      },
      {
        formatId: "yt-mp3",
        kind: "audio",
        container: "mp3",
        qualityLabel: "320 kbps",
        note: "Audio Berkualitas Tinggi",
        fileSizeLabel: "11.2 MB",
        recommended: true,
      },
      {
        formatId: "yt-m4a",
        kind: "audio",
        container: "m4a",
        qualityLabel: "128 kbps",
        note: "Ringan untuk Mobile",
        fileSizeLabel: "5.4 MB",
      },
    ],
  },
  whatsapp: {
    platform: "whatsapp",
    sourceUrl: "https://whatsapp.com/channel/saveyours-demo/104",
    title: "Sorotan Berita Teknologi Mingguan — Pembaruan AI & Perangkat Mobile",
    author: "Kanal Tech Indonesia (WhatsApp Channel)",
    durationSeconds: 74,
    thumbnailUrl: "/demo/thumb-whatsapp.svg",
    formats: [
      {
        formatId: "wa-hd",
        kind: "video",
        container: "mp4",
        qualityLabel: "720p HD",
        note: "Saluran Publik",
        fileSizeLabel: "9.8 MB",
        recommended: true,
      },
      {
        formatId: "wa-sd",
        kind: "video",
        container: "mp4",
        qualityLabel: "480p SD",
        note: "Siap Kirim Ulang",
        fileSizeLabel: "5.1 MB",
      },
      {
        formatId: "wa-mp3",
        kind: "audio",
        container: "mp3",
        qualityLabel: "128 kbps",
        note: "Ekstrak Suara",
        fileSizeLabel: "1.2 MB",
        recommended: true,
      },
    ],
  },
};

function buildDemoVideoResult(platform: PlatformId): ResolveVideoResult {
  const fixture = DEMO_FIXTURES[platform];
  const formats: MediaFormat[] = fixture.formats.map((f) => {
    const filename = sanitizeFilename(
      `${platform}_${fixture.title}_${f.qualityLabel}`,
      f.container
    );
    return {
      ...f,
      filename,
      downloadToken: signDownloadToken({
        demoKind: f.kind === "audio" ? "mp3" : "mp4",
        filename,
        mimeType: f.kind === "audio" ? "audio/mpeg" : "video/mp4",
      }),
    };
  });

  return {
    resultType: "video",
    id: `demo_${platform}_${Date.now()}`,
    platform,
    sourceUrl: fixture.sourceUrl,
    title: fixture.title,
    author: fixture.author,
    durationLabel: formatDuration(fixture.durationSeconds),
    thumbnailUrl: fixture.thumbnailUrl,
    isDemo: true,
    formats,
    resolvedAt: new Date().toISOString(),
  };
}

function buildDemoTikTokPhotoResult(): ResolvePhotoResult {
  const title = "4 Tips Fotografi HP Agar Hasil Foto Lebih Tajam dan Natural";
  const slides: PhotoSlideItem[] = [1, 2, 3, 4].map((index) => {
    const filename = sanitizeFilename(`tiktok_slide_${String(index).padStart(2, "0")}`, "jpg");
    return {
      index,
      imageUrl: `/demo/slide-${index}.svg`,
      width: 1080,
      height: 1350,
      resolutionLabel: "1080×1350",
      filename,
      downloadToken: signDownloadToken({
        demoKind: "jpg",
        demoSlideIndex: index,
        filename,
        mimeType: "image/jpeg",
      }),
    };
  });

  const zipFilename = sanitizeFilename(`tiktok_slides_${title}`, "zip");
  const zipDownloadToken = signZipToken({
    slides: slides.map((s) => ({
      demoSlideIndex: s.index,
      filename: s.filename,
    })),
    zipFilename,
  });

  const audioFilename = sanitizeFilename(`tiktok_slide_audio`, "mp3");
  const audioFormat: MediaFormat = {
    formatId: "demo-slide-mp3",
    kind: "audio",
    container: "mp3",
    qualityLabel: "192 kbps",
    note: "Musik Latar Slide",
    fileSizeLabel: "1.1 MB",
    recommended: true,
    filename: audioFilename,
    downloadToken: signDownloadToken({
      demoKind: "mp3",
      filename: audioFilename,
      mimeType: "audio/mpeg",
    }),
  };

  return {
    resultType: "photos",
    id: `demo_photos_${Date.now()}`,
    platform: "tiktok",
    sourceUrl: DEMO_TIKTOK_PHOTO_URL,
    title,
    author: "@studiokreatif.id",
    isDemo: true,
    slides,
    zipDownloadToken,
    zipFilename,
    audioFormat,
    resolvedAt: new Date().toISOString(),
  };
}

function buildDemoTikTokProfileResult(page: number): ResolveProfileResult {
  const allVideos: ProfileVideoItem[] = [
    {
      id: "demo-tt-1",
      title: "Sinematografi HP 60 Detik di Sudirman Jakarta Saat Senja",
      videoUrl: "https://vt.tiktok.com/saveyours-demo-jakarta/",
      thumbnailUrl: "/demo/thumb-tiktok.svg",
      durationLabel: "00:58",
      viewCountLabel: "412K",
      likeCountLabel: "32.4K",
      author: "@studiokreatif.id",
      mediaKind: "video",
    },
    {
      id: "demo-tt-slide",
      title: "4 Tips Fotografi HP Agar Hasil Foto Lebih Tajam dan Natural",
      videoUrl: DEMO_TIKTOK_PHOTO_URL,
      thumbnailUrl: "/demo/slide-1.svg",
      durationLabel: "Foto Slide",
      viewCountLabel: "345K",
      likeCountLabel: "29.1K",
      author: "@studiokreatif.id",
      mediaKind: "photo",
    },
    {
      id: "demo-tt-2",
      title: "Trik Transisi Kamera Tanpa Gimbal Pakai Smartphone",
      videoUrl: "https://vt.tiktok.com/saveyours-demo-jakarta/",
      thumbnailUrl: "/demo/thumb-tiktok.svg",
      durationLabel: "00:34",
      viewCountLabel: "289K",
      likeCountLabel: "21.8K",
      author: "@studiokreatif.id",
      mediaKind: "video",
    },
    {
      id: "demo-tt-3",
      title: "Setting Warna Natural CapCut untuk Video Malam Hari",
      videoUrl: "https://vt.tiktok.com/saveyours-demo-jakarta/",
      thumbnailUrl: "/demo/thumb-tiktok.svg",
      durationLabel: "01:12",
      viewCountLabel: "194K",
      likeCountLabel: "15.1K",
      author: "@studiokreatif.id",
      mediaKind: "video",
    },
    {
      id: "demo-tt-4",
      title: "Perbandingan Mikrofon Clip-On Murah untuk Konten Outdoor",
      videoUrl: "https://vt.tiktok.com/saveyours-demo-jakarta/",
      thumbnailUrl: "/demo/thumb-tiktok.svg",
      durationLabel: "00:49",
      viewCountLabel: "158K",
      likeCountLabel: "9.4K",
      author: "@studiokreatif.id",
      mediaKind: "video",
    },
    {
      id: "demo-tt-5",
      title: "Angle Wajib Saat Rekam Makanan UMKM Agar Lebih Menarik",
      videoUrl: "https://vt.tiktok.com/saveyours-demo-jakarta/",
      thumbnailUrl: "/demo/thumb-tiktok.svg",
      durationLabel: "00:41",
      viewCountLabel: "327K",
      likeCountLabel: "26.2K",
      author: "@studiokreatif.id",
      mediaKind: "video",
    },
  ];

  return {
    resultType: "profile",
    id: `demo_profile_${Date.now()}`,
    platform: "tiktok",
    username: "@studiokreatif.id",
    displayName: "Studio Kreatif Indonesia",
    profileUrl: DEMO_TIKTOK_PROFILE_URL,
    isDemo: true,
    page,
    pageSize: 6,
    hasMore: false,
    videos: allVideos,
    resolvedAt: new Date().toISOString(),
  };
}

async function runYtDlpJson(args: string[], timeoutMs = 22_000): Promise<string | null> {
  const candidates: Array<{ cmd: string; fullArgs: string[] }> = [
    { cmd: "yt-dlp", fullArgs: args },
    { cmd: "python", fullArgs: ["-m", "yt_dlp", ...args] },
  ];

  for (const candidate of candidates) {
    try {
      const { stdout } = await execFileAsync(candidate.cmd, candidate.fullArgs, {
        timeout: timeoutMs,
        maxBuffer: 15 * 1024 * 1024,
      });
      if (stdout.trim()) return stdout;
    } catch {
      continue;
    }
  }
  return null;
}

async function tryTikTokPhotoExtractor(
  url: string
): Promise<ResolvePhotoResult | null> {
  const scriptPath = path.join(
    process.cwd(),
    "scripts",
    "tiktok_photo_extract.py"
  );

  try {
    const { stdout } = await execFileAsync("python", [scriptPath, url], {
      timeout: 20_000,
      maxBuffer: 8 * 1024 * 1024,
    });
    if (!stdout.trim()) return null;

    const parsed = JSON.parse(stdout) as {
      ok?: boolean;
      id?: string;
      sourceUrl?: string;
      title?: string;
      author?: string;
      slides?: Array<{
        index: number;
        url: string;
        width: number;
        height: number;
      }>;
      musicUrl?: string | null;
      musicTitle?: string | null;
    };

    if (!parsed.ok || !parsed.slides || parsed.slides.length === 0) {
      return null;
    }

    const title = parsed.title || "Foto TikTok";
    const author = parsed.author || "@tiktok";
    const sourceUrl = parsed.sourceUrl || url;

    const slides: PhotoSlideItem[] = parsed.slides.map((s) => {
      const lowUrl = s.url.toLowerCase();
      const ext = lowUrl.includes(".png")
        ? "png"
        : lowUrl.includes(".webp")
        ? "webp"
        : "jpg";
      const mimeType =
        ext === "png"
          ? "image/png"
          : ext === "webp"
          ? "image/webp"
          : "image/jpeg";
      const filename = sanitizeFilename(
        `tiktok_${parsed.id || "photo"}_slide-${String(s.index).padStart(2, "0")}`,
        ext
      );

      return {
        index: s.index,
        imageUrl: s.url,
        width: s.width || 1080,
        height: s.height || 1350,
        resolutionLabel: `${s.width || 1080}×${s.height || 1350}`,
        filename,
        downloadToken: signDownloadToken({
          targetUrl: s.url,
          referer: "https://www.tiktok.com/",
          filename,
          mimeType,
        }),
      };
    });

    const zipFilename = sanitizeFilename(
      `tiktok_${parsed.id || "slides"}_all`,
      "zip"
    );
    const zipDownloadToken =
      slides.length > 1
        ? signZipToken({
            slides: slides.map((s) => ({
              url: s.imageUrl,
              filename: s.filename,
            })),
            zipFilename,
            referer: "https://www.tiktok.com/",
          })
        : undefined;

    let audioFormat: MediaFormat | undefined;
    if (parsed.musicUrl) {
      const audioFilename = sanitizeFilename(
        `tiktok_${parsed.id || "photo"}_audio`,
        "mp3"
      );
      audioFormat = {
        formatId: "tiktok-photo-music",
        kind: "audio",
        container: "mp3",
        qualityLabel: "MP3",
        note: parsed.musicTitle || "Musik Latar Slide",
        fileSizeLabel: "—",
        recommended: true,
        filename: audioFilename,
        downloadToken: signDownloadToken({
          targetUrl: parsed.musicUrl,
          referer: "https://www.tiktok.com/",
          filename: audioFilename,
          mimeType: "audio/mpeg",
        }),
      };
    }

    return {
      resultType: "photos",
      id: parsed.id || `tt_photo_${Date.now()}`,
      platform: "tiktok",
      sourceUrl,
      title,
      author,
      isDemo: false,
      slides,
      zipDownloadToken,
      zipFilename,
      audioFormat,
      resolvedAt: new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

async function resolveTikTokProfileLive(
  profileUrl: string,
  username: string,
  page: number,
  pageSize: number
): Promise<ResolveProfileResult | null> {
  const start = (page - 1) * pageSize + 1;
  const end = start + pageSize;

  const stdout = await runYtDlpJson(
    [
      "--flat-playlist",
      "--dump-single-json",
      "--playlist-start",
      String(start),
      "--playlist-end",
      String(end),
      "--no-warnings",
      profileUrl,
    ],
    28_000
  );

  if (!stdout) return null;

  try {
    const data = JSON.parse(stdout) as {
      id?: string;
      title?: string;
      uploader?: string;
      webpage_url?: string;
      entries?: Array<{
        id?: string;
        title?: string;
        description?: string;
        url?: string;
        webpage_url?: string;
        duration?: number;
        view_count?: number;
        like_count?: number;
        thumbnail?: string;
        thumbnails?: Array<{ id?: string; url?: string }>;
        uploader?: string;
        channel?: string;
      }>;
    };

    const rawEntries = (data.entries || []).filter(Boolean);
    if (rawEntries.length === 0) return null;

    const hasMore = rawEntries.length > pageSize;
    const sliced = rawEntries.slice(0, pageSize);

    const firstChannel = sliced[0]?.channel || data.title || username;
    const cleanHandle = username.startsWith("@") ? username : `@${username}`;

    const videos: ProfileVideoItem[] = sliced.map((entry, idx) => {
      const cover =
        entry.thumbnails?.find((t) => t.id === "originCover")?.url ||
        entry.thumbnails?.find((t) => t.id === "cover")?.url ||
        entry.thumbnails?.[0]?.url ||
        entry.thumbnail ||
        "/demo/thumb-tiktok.svg";

      const isPhoto =
        !entry.duration ||
        entry.duration <= 0 ||
        cover.toLowerCase().includes("photomode");

      const baseUrl =
        entry.webpage_url ||
        entry.url ||
        `https://www.tiktok.com/${cleanHandle}/${isPhoto ? "photo" : "video"}/${entry.id || idx}`;

      const itemUrl = isPhoto
        ? baseUrl.replace(/\/video\/(\d+)/, "/photo/$1")
        : baseUrl;

      const caption =
        entry.title?.trim() ||
        entry.description?.trim() ||
        `Konten ${cleanHandle} #${start + idx}`;

      return {
        id: entry.id || `tt_${start + idx}`,
        title: caption,
        videoUrl: itemUrl,
        thumbnailUrl: cover,
        durationLabel: isPhoto ? "Foto / Slide" : formatDuration(entry.duration),
        viewCountLabel: formatCompactCount(entry.view_count),
        likeCountLabel: entry.like_count
          ? formatCompactCount(entry.like_count)
          : undefined,
        author: entry.uploader ? `@${entry.uploader}` : cleanHandle,
        mediaKind: isPhoto ? "photo" : "video",
      };
    });

    return {
      resultType: "profile",
      id: data.id || `tt_profile_${username}_${page}`,
      platform: "tiktok",
      username: cleanHandle,
      displayName: firstChannel,
      profileUrl: data.webpage_url || profileUrl,
      isDemo: false,
      page,
      pageSize,
      hasMore,
      videos,
      resolvedAt: new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .trim();
}

function extractMetaTag(html: string, key: string): string | null {
  const regex = new RegExp(
    `<meta[^>]+(?:property|name)=["']${key}["'][^>]+content=["']([^"']+)["'][^>]*>|<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${key}["'][^>]*>`,
    "i"
  );
  const match = html.match(regex);
  const value = match?.[1] || match?.[2];
  return value ? decodeHtmlEntities(value) : null;
}

async function tryYtDlpSingleVideo(
  url: string,
  platform: PlatformId
): Promise<ResolveVideoResult | null> {
  const stdout = await runYtDlpJson(
    ["--dump-single-json", "--no-playlist", "--no-warnings", url],
    22_000
  );
  if (!stdout) return null;

  try {
    const info = JSON.parse(stdout) as {
      id?: string;
      title?: string;
      uploader?: string;
      channel?: string;
      duration?: number;
      thumbnail?: string;
      thumbnails?: Array<{ id?: string; url?: string }>;
      webpage_url?: string;
      http_headers?: Record<string, string>;
      formats?: Array<{
        format_id?: string;
        ext?: string;
        height?: number;
        width?: number;
        vcodec?: string;
        acodec?: string;
        abr?: number;
        format_note?: string;
        filesize?: number;
        filesize_approx?: number;
        url?: string;
      }>;
    };

    const sourceUrl = info.webpage_url || url;
    const title = info.title?.trim() || "Video Tanpa Judul";
    const author =
      platform === "tiktok" && info.uploader
        ? `@${info.uploader}`
        : info.uploader || info.channel || platform.toUpperCase();
    const rawFormats = info.formats || [];
    const referer = info.http_headers?.Referer || sourceUrl;

    const progressive = rawFormats
      .filter(
        (f) =>
          f.url &&
          f.format_id &&
          f.vcodec &&
          f.vcodec !== "none" &&
          f.acodec &&
          f.acodec !== "none" &&
          (f.ext === "mp4" || f.ext === "webm")
      )
      .sort((a, b) => {
        const aWm =
          a.format_note?.toLowerCase().includes("watermark") ||
          a.format_id === "download"
            ? 1
            : 0;
        const bWm =
          b.format_note?.toLowerCase().includes("watermark") ||
          b.format_id === "download"
            ? 1
            : 0;
        if (aWm !== bWm) return aWm - bWm;

        const aH264 =
          a.vcodec?.toLowerCase().includes("h264") ||
          a.vcodec?.startsWith("avc")
            ? 1
            : 0;
        const bH264 =
          b.vcodec?.toLowerCase().includes("h264") ||
          b.vcodec?.startsWith("avc")
            ? 1
            : 0;
        const heightDiff = (b.height || 0) - (a.height || 0);
        if (heightDiff !== 0) return heightDiff;
        return bH264 - aH264;
      });

    const seenKeys = new Set<string>();
    const formats: MediaFormat[] = [];

    for (const f of progressive) {
      if (!f.url || !f.format_id) continue;
      const isWatermarked =
        Boolean(f.format_note?.toLowerCase().includes("watermark")) ||
        f.format_id === "download";
      const minDim = Math.min(
        f.width || f.height || 720,
        f.height || f.width || 720
      );
      const displayP =
        minDim >= 1000 ? 1080 : minDim >= 700 ? 720 : minDim >= 480 ? 540 : 360;
      const dedupeKey = `${displayP}_${isWatermarked ? "wm" : "nowm"}`;
      if (seenKeys.has(dedupeKey)) continue;
      seenKeys.add(dedupeKey);

      const container = f.ext === "webm" ? "webm" : "mp4";
      const qualityLabel = isWatermarked
        ? `${displayP}p Original`
        : displayP >= 1080
        ? "1080p HD"
        : displayP >= 720
        ? "720p HD"
        : `${displayP}p SD`;
      const filename = sanitizeFilename(
        `${platform}_${title}_${displayP}p`,
        container
      );

      formats.push({
        formatId: f.format_id,
        kind: "video",
        container,
        qualityLabel,
        note:
          platform === "tiktok"
            ? isWatermarked
              ? "Dengan Watermark"
              : "Tanpa Watermark"
            : "Video + Audio",
        fileSizeLabel: formatBytes(f.filesize || f.filesize_approx),
        recommended: !isWatermarked && formats.length === 0,
        downloadToken: signDownloadToken({
          targetUrl: f.url,
          ytdlpSourceUrl: sourceUrl,
          ytdlpFormatId: f.format_id,
          referer,
          filename,
          mimeType: container === "webm" ? "video/webm" : "video/mp4",
        }),
        filename,
      });

      if (formats.length >= 4) break;
    }

    const bestAudio = rawFormats
      .filter(
        (f) =>
          f.url &&
          f.format_id &&
          (!f.vcodec || f.vcodec === "none") &&
          f.acodec &&
          f.acodec !== "none"
      )
      .sort((a, b) => (b.abr || 0) - (a.abr || 0))[0];

    if (bestAudio?.url && bestAudio.format_id) {
      const container = bestAudio.ext === "mp3" ? "mp3" : "m4a";
      const filename = sanitizeFilename(`${platform}_${title}_audio`, container);
      formats.push({
        formatId: bestAudio.format_id,
        kind: "audio",
        container,
        qualityLabel: bestAudio.abr
          ? `${Math.round(bestAudio.abr)} kbps`
          : "Audio Asli",
        note: "Audio Asli",
        fileSizeLabel: formatBytes(
          bestAudio.filesize || bestAudio.filesize_approx
        ),
        recommended: true,
        downloadToken: signDownloadToken({
          targetUrl: bestAudio.url,
          ytdlpSourceUrl: sourceUrl,
          ytdlpFormatId: bestAudio.format_id,
          referer,
          filename,
          mimeType: container === "mp3" ? "audio/mpeg" : "audio/mp4",
        }),
        filename,
      });
    }

    if (formats.length === 0) return null;

    const thumb =
      info.thumbnail ||
      info.thumbnails?.find((t) => t.id === "originCover")?.url ||
      info.thumbnails?.[0]?.url ||
      `/demo/thumb-${platform}.svg`;

    return {
      resultType: "video",
      id: info.id || `ytdlp_${Date.now()}`,
      platform,
      sourceUrl,
      title,
      author,
      durationLabel: formatDuration(info.duration),
      thumbnailUrl: thumb,
      isDemo: false,
      formats,
      resolvedAt: new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

async function resolveTikTokPureNode(
  url: string
): Promise<ResolveVideoResult | ResolvePhotoResult | null> {
  try {
    const Tiktok = await import("@tobyg74/tiktok-api-dl");
    const normalizedForApi = url.replace(/\/photo\/(\d+)/, "/video/$1");

    for (const version of ["v1", "v2"] as const) {
      try {
        const res = await Tiktok.Downloader(normalizedForApi, { version });
        if (res.status !== "success" || !res.result) continue;

        const r = res.result as {
          type?: string;
          desc?: string;
          author?: { username?: string; nickname?: string };
          images?: string[];
          video?: {
            duration?: number;
            playAddr?: string[];
            downloadAddr?: string[];
            cover?: string[];
            originCover?: string[];
          };
          music?: {
            title?: string;
            playUrl?: string[];
          };
        };

        const title = r.desc?.trim() || "Konten TikTok";
        const author = r.author?.username
          ? `@${r.author.username}`
          : r.author?.nickname || "@tiktok";

        // Photo / Slideshow post
        if (r.type === "image" && Array.isArray(r.images) && r.images.length > 0) {
          const slides: PhotoSlideItem[] = r.images.map((imgUrl, idx) => {
            const filename = sanitizeFilename(
              `tiktok_slide_${String(idx + 1).padStart(2, "0")}`,
              "jpg"
            );
            return {
              index: idx + 1,
              imageUrl: imgUrl,
              width: 1080,
              height: 1350,
              resolutionLabel: "HD",
              filename,
              downloadToken: signDownloadToken({
                targetUrl: imgUrl,
                referer: "https://www.tiktok.com/",
                filename,
                mimeType: "image/jpeg",
              }),
            };
          });

          const zipFilename = sanitizeFilename(`tiktok_slides_${title}`, "zip");
          const zipDownloadToken =
            slides.length > 1
              ? signZipToken({
                  slides: slides.map((s) => ({
                    url: s.imageUrl,
                    filename: s.filename,
                  })),
                  zipFilename,
                  referer: "https://www.tiktok.com/",
                })
              : undefined;

          const musicUrl = r.music?.playUrl?.[0];
          const audioFormat: MediaFormat | undefined = musicUrl
            ? (() => {
                const audioFilename = sanitizeFilename(`tiktok_slide_audio`, "mp3");
                return {
                  formatId: "tt-node-slide-mp3",
                  kind: "audio",
                  container: "mp3",
                  qualityLabel: "MP3",
                  note: r.music?.title || "Musik Latar Slide",
                  fileSizeLabel: "—",
                  recommended: true,
                  filename: audioFilename,
                  downloadToken: signDownloadToken({
                    targetUrl: musicUrl,
                    referer: "https://www.tiktok.com/",
                    filename: audioFilename,
                    mimeType: "audio/mpeg",
                  }),
                };
              })()
            : undefined;

          return {
            resultType: "photos",
            id: `tt_node_photo_${Date.now()}`,
            platform: "tiktok",
            sourceUrl: url,
            title,
            author,
            isDemo: false,
            slides,
            zipDownloadToken,
            zipFilename,
            audioFormat,
            resolvedAt: new Date().toISOString(),
          };
        }

        // Video post
        const playUrl = r.video?.playAddr?.[0];
        const wmUrl = r.video?.downloadAddr?.[0];
        const musicUrl = r.music?.playUrl?.[0];
        const thumb =
          r.video?.originCover?.[0] ||
          r.video?.cover?.[0] ||
          "/demo/thumb-tiktok.svg";

        const formats: MediaFormat[] = [];

        if (playUrl) {
          const filename = sanitizeFilename(`tiktok_${title}_hd`, "mp4");
          formats.push({
            formatId: `tt-node-${version}-nowm`,
            kind: "video",
            container: "mp4",
            qualityLabel: "HD MP4",
            note: "Tanpa Watermark",
            fileSizeLabel: "—",
            recommended: true,
            filename,
            downloadToken: signDownloadToken({
              targetUrl: playUrl,
              referer: "https://www.tiktok.com/",
              filename,
              mimeType: "video/mp4",
            }),
          });
        }

        if (wmUrl && wmUrl !== playUrl) {
          const filename = sanitizeFilename(`tiktok_${title}_original`, "mp4");
          formats.push({
            formatId: `tt-node-${version}-wm`,
            kind: "video",
            container: "mp4",
            qualityLabel: "Original MP4",
            note: "Dengan Watermark",
            fileSizeLabel: "—",
            filename,
            downloadToken: signDownloadToken({
              targetUrl: wmUrl,
              referer: "https://www.tiktok.com/",
              filename,
              mimeType: "video/mp4",
            }),
          });
        }

        if (musicUrl) {
          const filename = sanitizeFilename(`tiktok_${title}_audio`, "mp3");
          formats.push({
            formatId: `tt-node-${version}-mp3`,
            kind: "audio",
            container: "mp3",
            qualityLabel: "MP3 Audio",
            note: r.music?.title || "Audio Asli",
            fileSizeLabel: "—",
            recommended: true,
            filename,
            downloadToken: signDownloadToken({
              targetUrl: musicUrl,
              referer: "https://www.tiktok.com/",
              filename,
              mimeType: "audio/mpeg",
            }),
          });
        }

        if (formats.length > 0) {
          return {
            resultType: "video",
            id: `tt_node_${Date.now()}`,
            platform: "tiktok",
            sourceUrl: url,
            title,
            author,
            durationLabel: formatDuration(r.video?.duration),
            thumbnailUrl: thumb,
            isDemo: false,
            formats,
            resolvedAt: new Date().toISOString(),
          };
        }
      } catch {
        continue;
      }
    }
  } catch {
    return null;
  }
  return null;
}

async function resolveYouTubeOEmbedFallback(
  url: string
): Promise<ResolveVideoResult | null> {
  try {
    const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(url)}&format=json`;
    const res = await fetch(oembedUrl, { signal: AbortSignal.timeout(7000) });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      title?: string;
      author_name?: string;
      thumbnail_url?: string;
    };
    if (!data.title) return null;

    return {
      resultType: "video",
      id: `yt_meta_${Date.now()}`,
      platform: "youtube",
      sourceUrl: url,
      title: data.title,
      author: data.author_name || "YouTube",
      durationLabel: "Live / VOD",
      thumbnailUrl: data.thumbnail_url || "/demo/thumb-youtube.svg",
      isDemo: false,
      notice:
        "Metadata YouTube berhasil diambil, namun stream video langsung sedang dibatasi oleh server sumber.",
      formats: [],
      resolvedAt: new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

async function resolveOpenGraphFallback(
  url: string,
  platform: "instagram" | "whatsapp"
): Promise<ResolveVideoResult | null> {
  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(8000),
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml",
      },
      redirect: "follow",
    });
    if (!res.ok) return null;
    const html = await res.text();
    const title =
      extractMetaTag(html, "og:title") ||
      extractMetaTag(html, "twitter:title");
    const thumbnail =
      extractMetaTag(html, "og:image") || `/demo/thumb-${platform}.svg`;
    const videoUrl =
      extractMetaTag(html, "og:video:secure_url") ||
      extractMetaTag(html, "og:video");

    if (!title && !videoUrl) return null;

    const cleanTitle =
      title ||
      (platform === "whatsapp"
        ? "Postingan WhatsApp Channel"
        : "Video Instagram Publik");
    const formats: MediaFormat[] = [];

    if (videoUrl && videoUrl.startsWith("https://")) {
      const filename = sanitizeFilename(`${platform}_${cleanTitle}`, "mp4");
      formats.push({
        formatId: `${platform}-og-mp4`,
        kind: "video",
        container: "mp4",
        qualityLabel: "HD MP4",
        note: "Stream Publik",
        fileSizeLabel: "—",
        recommended: true,
        downloadToken: signDownloadToken({
          targetUrl: videoUrl,
          filename,
          mimeType: "video/mp4",
        }),
        filename,
      });
    }

    return {
      resultType: "video",
      id: `${platform}_${Date.now()}`,
      platform,
      sourceUrl: url,
      title: cleanTitle,
      author: platform === "whatsapp" ? "WhatsApp Channel" : "Instagram",
      durationLabel: "Publik",
      thumbnailUrl: thumbnail,
      isDemo: false,
      notice:
        formats.length === 0
          ? platform === "whatsapp"
            ? "Metadata saluran terbaca, namun WhatsApp Channel belum mengekspos berkas video langsung pada tautan ini."
            : "Metadata terbaca, namun video langsung membutuhkan akun publik yang dapat diakses tanpa login."
          : undefined,
      formats,
      resolvedAt: new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export async function resolveMediaLink(
  rawInput: string,
  options?: { page?: number; pageSize?: number }
): Promise<
  { ok: true; data: ResolveResult } | { ok: false; status: number; error: ResolveErrorResponse }
> {
  const parsed = detectLink(rawInput);
  const page = Math.max(1, Math.min(20, options?.page ?? 1));
  const pageSize = Math.max(4, Math.min(24, options?.pageSize ?? 12));

  if (!parsed) {
    return {
      ok: false,
      status: 400,
      error: {
        errorCode: "INVALID_URL",
        messageId: "Tautan tidak dikenali sebagai URL yang valid.",
        messageEn: "This input does not contain a valid link.",
        hintId:
          "Salin tautan video, foto slide, atau profil TikTok (@username), Instagram, YouTube, atau WhatsApp Channel lalu tempel kembali.",
        hintEn:
          "Copy a video, photo slideshow, or TikTok profile link (@username), Instagram, YouTube, or WhatsApp Channel URL and paste it again.",
      },
    };
  }

  if (!parsed.platform) {
    return {
      ok: false,
      status: 400,
      error: {
        errorCode: "UNSUPPORTED_PLATFORM",
        messageId: `Domain "${parsed.hostname}" belum didukung oleh SaveYours.`,
        messageEn: `The domain "${parsed.hostname}" is not supported by SaveYours yet.`,
        hintId:
          "Saat ini SaveYours mendukung tautan publik dari TikTok (video, foto slide & profil), Instagram, YouTube, dan WhatsApp Channel.",
        hintEn:
          "SaveYours currently supports public links from TikTok (videos, photo slides & profiles), Instagram, YouTube, and WhatsApp Channels.",
      },
    };
  }

  if (parsed.isWhatsAppPrivateOrStatus) {
    return {
      ok: false,
      status: 422,
      error: {
        errorCode: "WHATSAPP_E2EE",
        messageId:
          "Tautan chat pribadi, grup, atau Status WhatsApp tidak dapat diunduh lewat link.",
        messageEn:
          "Private WhatsApp chats, groups, or Status updates cannot be downloaded via link.",
        hintId:
          "WhatsApp melindungi chat dan Status dengan enkripsi end-to-end tanpa URL publik. Gunakan tautan postingan WhatsApp Channel publik (whatsapp.com/channel/...).",
        hintEn:
          "WhatsApp protects private chats and Status with end-to-end encryption and no public URLs. Paste a public WhatsApp Channel post link (whatsapp.com/channel/...).",
      },
    };
  }

  // TikTok Profile handling (Demo or Live)
  if (parsed.isTikTokProfile && parsed.tiktokUsername) {
    if (parsed.isDemo) {
      return { ok: true, data: buildDemoTikTokProfileResult(page) };
    }

    const profileData = await resolveTikTokProfileLive(
      parsed.normalizedUrl,
      parsed.tiktokUsername,
      page,
      pageSize
    );

    if (profileData) {
      return { ok: true, data: profileData };
    }

    return {
      ok: false,
      status: 422,
      error: {
        errorCode: "PRIVATE_OR_UNAVAILABLE",
        messageId: `Daftar konten dari profil @${parsed.tiktokUsername} tidak dapat dimuat.`,
        messageEn: `Could not load posts from TikTok profile @${parsed.tiktokUsername}.`,
        hintId:
          "Pastikan akun TikTok bersifat publik, ejaan username benar, dan memiliki minimal 1 postingan publik.",
        hintEn:
          "Make sure the TikTok account is public, the username is spelled correctly, and it has at least one public post.",
      },
    };
  }

  // TikTok Photo / Slideshow demo or explicit /photo/ link
  if (parsed.platform === "tiktok" && parsed.isTikTokPhotoUrl) {
    if (parsed.isDemo) {
      return { ok: true, data: buildDemoTikTokPhotoResult() };
    }
    const photoResult = await tryTikTokPhotoExtractor(parsed.normalizedUrl);
    if (photoResult) {
      return { ok: true, data: photoResult };
    }
  }

  if (parsed.isDemo) {
    return { ok: true, data: buildDemoVideoResult(parsed.platform) };
  }

  // Single video extraction via yt-dlp
  const ytdlpResult = await tryYtDlpSingleVideo(
    parsed.normalizedUrl,
    parsed.platform
  );
  if (ytdlpResult) {
    return { ok: true, data: ytdlpResult };
  }

  // If yt-dlp found no video formats on a TikTok URL (e.g. vt.tiktok.com, photomode, or Vercel serverless without Python),
  // try Python photo extractor first, then pure Node.js TikTok extractor!
  if (parsed.platform === "tiktok") {
    const photoFallback = await tryTikTokPhotoExtractor(parsed.normalizedUrl);
    if (photoFallback) {
      return { ok: true, data: photoFallback };
    }

    const pureNodeResult = await resolveTikTokPureNode(parsed.normalizedUrl);
    if (pureNodeResult) {
      return { ok: true, data: pureNodeResult };
    }
  }

  // Lightweight fallbacks
  if (parsed.platform === "youtube") {
    const yt = await resolveYouTubeOEmbedFallback(parsed.normalizedUrl);
    if (yt) return { ok: true, data: yt };
  }

  if (parsed.platform === "instagram" || parsed.platform === "whatsapp") {
    const og = await resolveOpenGraphFallback(
      parsed.normalizedUrl,
      parsed.platform
    );
    if (og) return { ok: true, data: og };
  }

  return {
    ok: false,
    status: 422,
    error: {
      errorCode: "PRIVATE_OR_UNAVAILABLE",
      messageId:
        "Media tidak dapat diambil. Konten mungkin bersifat privat, sudah dihapus, atau dibatasi platform.",
      messageEn:
        "Could not fetch this media. The post may be private, deleted, or restricted by the source platform.",
      hintId:
        "Pastikan akun dan postingan bersifat publik, atau coba gunakan salah satu tombol contoh tautan di bawah kotak input.",
      hintEn:
        "Make sure the post and account are public, or test the flow using one of the sample link buttons below.",
    },
  };
}
