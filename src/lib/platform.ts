import type { PlatformId } from "./types";

export interface ParsedLink {
  rawUrl: string;
  normalizedUrl: string;
  hostname: string;
  platform: PlatformId | null;
  isTikTokProfile: boolean;
  isTikTokPhotoUrl: boolean;
  tiktokUsername?: string;
  isWhatsAppPrivateOrStatus: boolean;
  isDemo: boolean;
}

const TIKTOK_HOSTS = new Set([
  "tiktok.com",
  "www.tiktok.com",
  "m.tiktok.com",
  "vt.tiktok.com",
  "vm.tiktok.com",
]);

const INSTAGRAM_HOSTS = new Set([
  "instagram.com",
  "www.instagram.com",
  "m.instagram.com",
  "instagr.am",
]);

const YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "youtu.be",
  "music.youtube.com",
]);

const WHATSAPP_HOSTS = new Set([
  "whatsapp.com",
  "www.whatsapp.com",
  "chat.whatsapp.com",
  "wa.me",
]);

const DEMO_URLS: Record<PlatformId, string> = {
  tiktok: "https://vt.tiktok.com/saveyours-demo-jakarta/",
  instagram: "https://www.instagram.com/reel/saveyours-demo-coffee/",
  youtube: "https://youtu.be/saveyours-demo-studio",
  whatsapp: "https://whatsapp.com/channel/saveyours-demo/104",
};

export const DEMO_TIKTOK_PROFILE_URL =
  "https://www.tiktok.com/@saveyours-demo-profile";

export const DEMO_TIKTOK_PHOTO_URL =
  "https://www.tiktok.com/@studiokreatif.id/photo/saveyours-demo-slides";

export function getDemoUrl(platform: PlatformId): string {
  return DEMO_URLS[platform];
}

export function extractFirstUrl(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  if (/^@[a-zA-Z0-9._-]{2,40}$/.test(trimmed)) {
    return `https://www.tiktok.com/${trimmed}`;
  }

  const match = trimmed.match(/https?:\/\/[^\s"'<>]+/i);
  if (match) {
    return match[0].replace(/[),.;!?]+$/, "");
  }

  const bareMatch = trimmed.match(
    /(?:^|\s)((?:www\.|m\.|vt\.|vm\.|chat\.)?(?:tiktok\.com|instagram\.com|youtube\.com|youtu\.be|whatsapp\.com|wa\.me)\/[^\s"'<>]+)/i
  );
  if (bareMatch) {
    return `https://${bareMatch[1].replace(/[),.;!?]+$/, "")}`;
  }

  return null;
}

export function isPrivateOrBlockedHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (
    lower === "localhost" ||
    lower.endsWith(".local") ||
    lower.endsWith(".internal") ||
    lower === "0.0.0.0" ||
    lower === "::1"
  ) {
    return true;
  }
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(lower)) {
    return true;
  }
  if (lower.startsWith("[") || lower.includes(":")) {
    return true;
  }
  return false;
}

export function detectLink(rawInput: string): ParsedLink | null {
  const extracted = extractFirstUrl(rawInput);
  if (!extracted) return null;

  let parsed: URL;
  try {
    parsed = new URL(extracted);
  } catch {
    return null;
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return null;
  }

  const hostname = parsed.hostname.toLowerCase();
  if (isPrivateOrBlockedHost(hostname)) {
    return null;
  }

  const normalizedUrl = parsed.toString();
  const isDemo = normalizedUrl.includes("saveyours-demo");

  if (TIKTOK_HOSTS.has(hostname)) {
    const profileMatch = parsed.pathname.match(/^\/@([a-zA-Z0-9._-]+)\/?$/);
    const isTikTokProfile =
      Boolean(profileMatch) &&
      (hostname === "tiktok.com" ||
        hostname === "www.tiktok.com" ||
        hostname === "m.tiktok.com");
    const isTikTokPhotoUrl = /\/photo\//i.test(parsed.pathname);

    return {
      rawUrl: extracted,
      normalizedUrl:
        isTikTokProfile && profileMatch
          ? `https://www.tiktok.com/@${profileMatch[1]}`
          : normalizedUrl,
      hostname,
      platform: "tiktok",
      isTikTokProfile,
      isTikTokPhotoUrl,
      tiktokUsername: profileMatch ? profileMatch[1] : undefined,
      isWhatsAppPrivateOrStatus: false,
      isDemo,
    };
  }

  if (INSTAGRAM_HOSTS.has(hostname)) {
    return {
      rawUrl: extracted,
      normalizedUrl,
      hostname,
      platform: "instagram",
      isTikTokProfile: false,
      isTikTokPhotoUrl: false,
      isWhatsAppPrivateOrStatus: false,
      isDemo,
    };
  }

  if (YOUTUBE_HOSTS.has(hostname)) {
    return {
      rawUrl: extracted,
      normalizedUrl,
      hostname,
      platform: "youtube",
      isTikTokProfile: false,
      isTikTokPhotoUrl: false,
      isWhatsAppPrivateOrStatus: false,
      isDemo,
    };
  }

  if (WHATSAPP_HOSTS.has(hostname)) {
    const isChannel =
      (hostname === "whatsapp.com" || hostname === "www.whatsapp.com") &&
      parsed.pathname.toLowerCase().startsWith("/channel/");

    return {
      rawUrl: extracted,
      normalizedUrl,
      hostname,
      platform: "whatsapp",
      isTikTokProfile: false,
      isTikTokPhotoUrl: false,
      isWhatsAppPrivateOrStatus: !isChannel,
      isDemo,
    };
  }

  return {
    rawUrl: extracted,
    normalizedUrl,
    hostname,
    platform: null,
    isTikTokProfile: false,
    isTikTokPhotoUrl: false,
    isWhatsAppPrivateOrStatus: false,
    isDemo: false,
  };
}

export function formatDuration(seconds: number | undefined | null): string {
  if (!seconds || !Number.isFinite(seconds) || seconds <= 0) return "00:00";
  const total = Math.round(seconds);
  const hrs = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function formatCompactCount(count: number | undefined | null): string {
  if (!count || !Number.isFinite(count) || count <= 0) return "—";
  if (count >= 1_000_000) {
    return `${(count / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  }
  if (count >= 1_000) {
    return `${(count / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  }
  return String(Math.round(count));
}

export function formatBytes(bytes: number | undefined | null): string {
  if (!bytes || !Number.isFinite(bytes) || bytes <= 0) return "—";
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(0)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function sanitizeFilename(name: string, ext: string): string {
  const slug = name
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 48);
  return `SaveYours_${slug || "media"}.${ext}`;
}
