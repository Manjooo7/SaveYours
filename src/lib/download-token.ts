import crypto from "crypto";

const SECRET =
  process.env.SAVEYOURS_TOKEN_SECRET ||
  "saveyours-ephemeral-dev-signing-secret-v1";

export interface DownloadTokenPayload {
  targetUrl?: string;
  ytdlpSourceUrl?: string;
  ytdlpFormatId?: string;
  referer?: string;
  demoKind?: "mp4" | "mp3" | "jpg";
  demoSlideIndex?: number;
  filename: string;
  mimeType: string;
  exp: number;
}

export interface ZipSlideEntry {
  url?: string;
  demoSlideIndex?: number;
  filename: string;
}

export interface ZipTokenPayload {
  slides: ZipSlideEntry[];
  zipFilename: string;
  referer?: string;
  exp: number;
}

function signObject<T extends object>(obj: T): string {
  const encoded = Buffer.from(JSON.stringify(obj)).toString("base64url");
  const sig = crypto
    .createHmac("sha256", SECRET)
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

function verifyObject<T extends { exp?: number }>(token: string): T | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const expectedSig = crypto
    .createHmac("sha256", SECRET)
    .update(encoded)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as T;
    if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function signDownloadToken(
  payload: Omit<DownloadTokenPayload, "exp">,
  ttlSeconds = 900
): string {
  return signObject<DownloadTokenPayload>({
    ...payload,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  });
}

export function verifyDownloadToken(token: string): DownloadTokenPayload | null {
  return verifyObject<DownloadTokenPayload>(token);
}

export function signZipToken(
  payload: Omit<ZipTokenPayload, "exp">,
  ttlSeconds = 900
): string {
  return signObject<ZipTokenPayload>({
    ...payload,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  });
}

export function verifyZipToken(token: string): ZipTokenPayload | null {
  return verifyObject<ZipTokenPayload>(token);
}
