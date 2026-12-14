import { NextRequest, NextResponse } from "next/server";
import { resolveMediaLink } from "@/lib/extractor";
import { checkRateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const clientIp =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "127.0.0.1";

  const rate = checkRateLimit(`resolve:${clientIp}`, 30, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        errorCode: "RATE_LIMITED",
        messageId:
          "Terlalu banyak permintaan dalam 1 menit. Tunggu sebentar lalu coba lagi.",
        messageEn:
          "Too many requests in one minute. Please wait briefly and try again.",
        hintId:
          "Batas penggunaan wajar adalah 30 permintaan per menit per perangkat.",
        hintEn: "Fair-use rate limit is 30 requests per minute per device.",
      },
      {
        status: 429,
        headers: {
          "X-RateLimit-Remaining": "0",
          "Retry-After": "30",
        },
      }
    );
  }

  let body: { url?: unknown; page?: unknown; pageSize?: unknown };
  try {
    body = (await request.json()) as {
      url?: unknown;
      page?: unknown;
      pageSize?: unknown;
    };
  } catch {
    return NextResponse.json(
      {
        errorCode: "INVALID_URL",
        messageId: "Format permintaan tidak valid.",
        messageEn: "Invalid request payload.",
        hintId: "Kirim objek JSON dengan properti url.",
        hintEn: "Send a JSON payload containing a url string.",
      },
      { status: 400 }
    );
  }

  const rawUrl = typeof body.url === "string" ? body.url : "";
  const page =
    typeof body.page === "number" && Number.isFinite(body.page)
      ? Math.floor(body.page)
      : 1;
  const pageSize =
    typeof body.pageSize === "number" && Number.isFinite(body.pageSize)
      ? Math.floor(body.pageSize)
      : 12;

  const result = await resolveMediaLink(rawUrl, { page, pageSize });

  if (!result.ok) {
    return NextResponse.json(result.error, {
      status: result.status,
      headers: {
        "X-RateLimit-Remaining": String(rate.remaining),
      },
    });
  }

  return NextResponse.json(result.data, {
    status: 200,
    headers: {
      "X-RateLimit-Remaining": String(rate.remaining),
      "Cache-Control": "no-store",
    },
  });
}
