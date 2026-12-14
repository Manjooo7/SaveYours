import { spawn } from "child_process";
import { NextRequest, NextResponse } from "next/server";
import { verifyDownloadToken } from "@/lib/download-token";
import { detectLink, isPrivateOrBlockedHost } from "@/lib/platform";

export const runtime = "nodejs";

function buildDemoWavBuffer(): Uint8Array {
  const sampleRate = 8000;
  const durationSec = 1;
  const numSamples = sampleRate * durationSec;
  const dataSize = numSamples * 2;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, "RIFF");
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, dataSize, true);

  for (let i = 0; i < numSamples; i++) {
    const env = Math.min(1, i / 400) * Math.min(1, (numSamples - i) / 400);
    const sample = Math.sin((2 * Math.PI * 523.25 * i) / sampleRate) * 0.25 * env;
    view.setInt16(44 + i * 2, Math.round(sample * 32767), true);
  }

  return new Uint8Array(buffer);
}

function streamViaYtDlp(
  sourceUrl: string,
  formatId: string,
  filename: string,
  mimeType: string
): NextResponse {
  const child = spawn(
    "python",
    [
      "-m",
      "yt_dlp",
      "-f",
      formatId,
      "-o",
      "-",
      "--no-playlist",
      "--no-warnings",
      "--quiet",
      sourceUrl,
    ],
    { stdio: ["ignore", "pipe", "ignore"] }
  );

  const webStream = new ReadableStream<Uint8Array>({
    start(controller) {
      child.stdout.on("data", (chunk: Buffer) => {
        controller.enqueue(new Uint8Array(chunk));
      });
      child.stdout.on("end", () => {
        try {
          controller.close();
        } catch {
          // Stream already closed
        }
      });
      child.on("error", (err) => {
        try {
          controller.error(err);
        } catch {
          // Ignore
        }
      });
    },
    cancel() {
      child.kill();
    },
  });

  return new NextResponse(webStream, {
    status: 200,
    headers: {
      "Content-Type": mimeType,
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token");
  if (!token) {
    return NextResponse.json(
      { error: "Token unduhan tidak ditemukan." },
      { status: 400 }
    );
  }

  const payload = verifyDownloadToken(token);
  if (!payload) {
    return NextResponse.json(
      {
        error:
          "Tautan unduhan sudah kedaluwarsa. Ambil ulang video untuk membuat tautan baru.",
      },
      { status: 403 }
    );
  }

  if (payload.demoKind) {
    if (payload.demoKind === "jpg") {
      const idx = payload.demoSlideIndex || 1;
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350" fill="none"><rect width="1080" height="1350" fill="#101828"/><rect x="72" y="72" width="936" height="1206" rx="32" fill="#1D2939" stroke="#344054" stroke-width="4"/><rect x="128" y="132" width="220" height="58" rx="29" fill="#0F52FF"/><text x="172" y="170" fill="#FFFFFF" font-family="system-ui, sans-serif" font-size="28" font-weight="700">Slide 0${idx}</text><text x="128" y="1060" fill="#FFFFFF" font-family="system-ui, sans-serif" font-size="40" font-weight="700">SaveYours Contoh Foto TikTok #${idx}</text></svg>`;
      const bytes = new TextEncoder().encode(svg);
      const demoFilename = payload.filename.replace(/\.(jpg|jpeg|webp|png)$/i, "_demo.svg");
      return new NextResponse(Buffer.from(bytes), {
        status: 200,
        headers: {
          "Content-Type": "image/svg+xml",
          "Content-Disposition": `attachment; filename="${demoFilename}"`,
          "Content-Length": String(bytes.byteLength),
          "Cache-Control": "no-store",
        },
      });
    }

    const bytes = buildDemoWavBuffer();
    const demoFilename = payload.filename.replace(
      /\.(mp4|mp3|m4a)$/,
      "_demo.wav"
    );
    return new NextResponse(Buffer.from(bytes), {
      status: 200,
      headers: {
        "Content-Type": "audio/wav",
        "Content-Disposition": `attachment; filename="${demoFilename}"`,
        "Content-Length": String(bytes.byteLength),
        "Cache-Control": "no-store",
      },
    });
  }

  // Prefer streaming via yt-dlp directly when sourceUrl & formatId are signed
  // (avoids TikTok CDN 403 cookie/token rejections reliably!)
  if (
    payload.ytdlpSourceUrl &&
    payload.ytdlpFormatId &&
    /^[a-zA-Z0-9._-]+$/.test(payload.ytdlpFormatId)
  ) {
    const validatedSource = detectLink(payload.ytdlpSourceUrl);
    if (validatedSource?.platform) {
      return streamViaYtDlp(
        validatedSource.normalizedUrl,
        payload.ytdlpFormatId,
        payload.filename,
        payload.mimeType
      );
    }
  }

  if (!payload.targetUrl) {
    return NextResponse.json(
      { error: "Target media tidak valid." },
      { status: 400 }
    );
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(payload.targetUrl);
  } catch {
    return NextResponse.json(
      { error: "URL media tidak valid." },
      { status: 400 }
    );
  }

  if (
    (parsedUrl.protocol !== "https:" && parsedUrl.protocol !== "http:") ||
    isPrivateOrBlockedHost(parsedUrl.hostname)
  ) {
    return NextResponse.json(
      { error: "Host media tidak diizinkan." },
      { status: 403 }
    );
  }

  try {
    const upstream = await fetch(parsedUrl.toString(), {
      signal: AbortSignal.timeout(30_000),
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        ...(payload.referer ? { Referer: payload.referer } : {}),
      },
    });

    if (!upstream.ok || !upstream.body) {
      return NextResponse.json(
        { error: "Gagal mengalirkan media dari server sumber." },
        { status: 502 }
      );
    }

    const headers = new Headers();
    headers.set(
      "Content-Type",
      upstream.headers.get("content-type") || payload.mimeType
    );
    headers.set(
      "Content-Disposition",
      `attachment; filename="${payload.filename}"`
    );
    headers.set("Cache-Control", "no-store");

    const contentLength = upstream.headers.get("content-length");
    if (contentLength) {
      headers.set("Content-Length", contentLength);
    }

    return new NextResponse(upstream.body, {
      status: 200,
      headers,
    });
  } catch {
    return NextResponse.json(
      { error: "Koneksi ke server sumber terputus saat mengunduh." },
      { status: 504 }
    );
  }
}
