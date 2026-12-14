import { NextRequest, NextResponse } from "next/server";
import { verifyZipToken } from "@/lib/download-token";
import { isPrivateOrBlockedHost } from "@/lib/platform";
import { buildStoreZip, type ZipInputFile } from "@/lib/zip";

export const runtime = "nodejs";

function buildDemoSlideSvg(index: number): Uint8Array {
  const titles = [
    "Komposisi Rule of Thirds",
    "Pencahayaan Golden Hour",
    "Warna Natural Tanpa Preset Berat",
    "Framing Jalanan Vertikal 4:5",
  ];
  const label = titles[(index - 1) % titles.length] || `Slide ${index}`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350" fill="none">
  <rect width="1080" height="1350" fill="#101828"/>
  <rect x="72" y="72" width="936" height="1206" rx="32" fill="#1D2939" stroke="#344054" stroke-width="4"/>
  <rect x="128" y="132" width="220" height="58" rx="29" fill="#0F52FF"/>
  <text x="172" y="170" fill="#FFFFFF" font-family="system-ui, sans-serif" font-size="28" font-weight="700">Slide 0${index}</text>
  <circle cx="540" cy="610" r="190" fill="#0F52FF" fill-opacity="0.22"/>
  <circle cx="540" cy="610" r="110" fill="#0F52FF" fill-opacity="0.65"/>
  <text x="128" y="1030" fill="#FFFFFF" font-family="system-ui, sans-serif" font-size="44" font-weight="700">${label}</text>
  <text x="128" y="1095" fill="#98A2B3" font-family="system-ui, sans-serif" font-size="28">SaveYours Contoh Foto Slide TikTok</text>
</svg>`;
  return new TextEncoder().encode(svg);
}

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token");
  if (!token) {
    return NextResponse.json(
      { error: "Token unduhan ZIP tidak ditemukan." },
      { status: 400 }
    );
  }

  const payload = verifyZipToken(token);
  if (!payload || !Array.isArray(payload.slides) || payload.slides.length === 0) {
    return NextResponse.json(
      { error: "Tautan unduhan ZIP sudah kedaluwarsa. Muat ulang tautan TikTok." },
      { status: 403 }
    );
  }

  const zipFiles: ZipInputFile[] = [];

  for (const slide of payload.slides.slice(0, 35)) {
    if (slide.demoSlideIndex) {
      zipFiles.push({
        name: slide.filename.replace(/\.(jpg|jpeg|webp)$/i, ".svg"),
        data: buildDemoSlideSvg(slide.demoSlideIndex),
      });
      continue;
    }

    if (!slide.url) continue;

    let parsed: URL;
    try {
      parsed = new URL(slide.url);
    } catch {
      continue;
    }
    if (
      (parsed.protocol !== "https:" && parsed.protocol !== "http:") ||
      isPrivateOrBlockedHost(parsed.hostname)
    ) {
      continue;
    }

    try {
      const res = await fetch(parsed.toString(), {
        signal: AbortSignal.timeout(15_000),
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
          ...(payload.referer ? { Referer: payload.referer } : {}),
        },
      });
      if (!res.ok) continue;
      const arr = new Uint8Array(await res.arrayBuffer());
      if (arr.byteLength > 0) {
        zipFiles.push({ name: slide.filename, data: arr });
      }
    } catch {
      continue;
    }
  }

  if (zipFiles.length === 0) {
    return NextResponse.json(
      { error: "Gagal mengunduh gambar slide dari server sumber." },
      { status: 502 }
    );
  }

  const zipBuffer = buildStoreZip(zipFiles);

  return new NextResponse(Buffer.from(zipBuffer), {
    status: 200,
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${payload.zipFilename}"`,
      "Content-Length": String(zipBuffer.byteLength),
      "Cache-Control": "no-store",
    },
  });
}
