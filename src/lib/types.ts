export type PlatformId = "tiktok" | "instagram" | "youtube" | "whatsapp";

export type Locale = "id" | "en";

export interface MediaFormat {
  formatId: string;
  kind: "video" | "audio";
  container: "mp4" | "webm" | "mp3" | "m4a";
  qualityLabel: string;
  note?: string;
  fileSizeLabel: string;
  recommended?: boolean;
  requiresMuxing?: boolean;
  requiresWorkerNote?: string;
  downloadToken: string;
  filename: string;
}

export interface ResolveVideoResult {
  resultType: "video";
  id: string;
  platform: PlatformId;
  sourceUrl: string;
  title: string;
  author: string;
  durationLabel: string;
  thumbnailUrl: string;
  isDemo: boolean;
  notice?: string;
  formats: MediaFormat[];
  resolvedAt: string;
}

export interface PhotoSlideItem {
  index: number;
  imageUrl: string;
  width: number;
  height: number;
  resolutionLabel: string;
  filename: string;
  downloadToken: string;
}

export interface ResolvePhotoResult {
  resultType: "photos";
  id: string;
  platform: "tiktok";
  sourceUrl: string;
  title: string;
  author: string;
  isDemo: boolean;
  slides: PhotoSlideItem[];
  zipDownloadToken?: string;
  zipFilename?: string;
  audioFormat?: MediaFormat;
  resolvedAt: string;
}

export interface ProfileVideoItem {
  id: string;
  title: string;
  videoUrl: string;
  thumbnailUrl: string;
  durationLabel: string;
  viewCountLabel: string;
  likeCountLabel?: string;
  author: string;
  mediaKind: "video" | "photo";
}

export interface ResolveProfileResult {
  resultType: "profile";
  id: string;
  platform: "tiktok";
  username: string;
  displayName: string;
  profileUrl: string;
  isDemo: boolean;
  page: number;
  pageSize: number;
  hasMore: boolean;
  videos: ProfileVideoItem[];
  resolvedAt: string;
}

export type ResolveResult =
  | ResolveVideoResult
  | ResolvePhotoResult
  | ResolveProfileResult;

export interface ResolveErrorResponse {
  errorCode:
    | "INVALID_URL"
    | "UNSUPPORTED_PLATFORM"
    | "WHATSAPP_E2EE"
    | "PRIVATE_OR_UNAVAILABLE"
    | "RATE_LIMITED"
    | "EXTRACTION_FAILED";
  messageId: string;
  messageEn: string;
  hintId: string;
  hintEn: string;
}

export interface HistoryItem {
  id: string;
  platform: PlatformId;
  sourceUrl: string;
  title: string;
  author: string;
  thumbnailUrl: string;
  qualityLabel: string;
  container: string;
  savedAt: string;
  isDemo?: boolean;
}
