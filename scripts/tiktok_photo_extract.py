import json
import re
import sys
import urllib.request
from yt_dlp import YoutubeDL
from yt_dlp.extractor.tiktok import TikTokIE


def resolve_redirects(url: str) -> str:
    if "vt.tiktok.com" in url or "vm.tiktok.com" in url:
        req = urllib.request.Request(
            url,
            headers={
                "User-Agent": (
                    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
                    "AppleWebKit/537.36 (KHTML, like Gecko) "
                    "Chrome/131.0.0.0 Safari/537.36"
                )
            },
        )
        try:
            with urllib.request.urlopen(req, timeout=10) as resp:
                return resp.geturl()
        except Exception:
            return url
    return url


def pick_best_image_url(url_list: list[str]) -> str | None:
    if not url_list:
        return None
    # Prefer JPEG/PNG over HEIC/HEIF for broad device compatibility
    for u in url_list:
        low = u.lower()
        if ".jpeg" in low or ".jpg" in low or ".png" in low:
            return u
    for u in url_list:
        low = u.lower()
        if ".webp" in low:
            return u
    return url_list[0]


def main() -> None:
    if len(sys.argv) < 2:
        print(json.dumps({"ok": False, "reason": "missing_url"}))
        return

    raw_url = sys.argv[1].strip()
    resolved_url = resolve_redirects(raw_url)

    match = re.search(r"/(?:video|photo)/(\d{10,25})", resolved_url)
    if not match:
        print(json.dumps({"ok": False, "reason": "no_item_id"}))
        return

    item_id = match.group(1)
    # TikTok's web SSR payload serves itemStruct (including imagePost) reliably on /video/<id>
    normalized_web_url = re.sub(r"/photo/(\d+)", r"/video/\1", resolved_url)

    with YoutubeDL({"quiet": True, "no_warnings": True}) as ydl:
        ie = TikTokIE(ydl)
        res = ie._extract_web_data_and_status(normalized_web_url, item_id, fatal=False)
        data = res[0] if isinstance(res, tuple) else res

    if not isinstance(data, dict):
        print(json.dumps({"ok": False, "reason": "no_data"}))
        return

    image_post = data.get("imagePost") or {}
    raw_images = image_post.get("images") or []
    if not raw_images:
        print(json.dumps({"ok": False, "reason": "not_photo_post"}))
        return

    slides = []
    for idx, img in enumerate(raw_images, start=1):
        url_list = (img.get("imageURL") or {}).get("urlList") or []
        best_url = pick_best_image_url(url_list)
        if not best_url:
            continue
        slides.append(
            {
                "index": idx,
                "url": best_url,
                "width": img.get("imageWidth") or 1080,
                "height": img.get("imageHeight") or 1350,
            }
        )

    if not slides:
        print(json.dumps({"ok": False, "reason": "empty_slides"}))
        return

    author_obj = data.get("author") or {}
    unique_id = author_obj.get("uniqueId") or ""
    nickname = author_obj.get("nickname") or ""
    author = f"@{unique_id}" if unique_id else (nickname or "@tiktok")

    music_obj = data.get("music") or {}
    music_url = music_obj.get("playUrl") or ""
    music_title = music_obj.get("title") or ""

    out = {
        "ok": True,
        "id": str(data.get("id") or item_id),
        "sourceUrl": resolved_url,
        "title": (data.get("desc") or "").strip() or f"Foto TikTok {author}",
        "author": author,
        "slides": slides,
        "musicUrl": music_url if isinstance(music_url, str) and music_url.startswith("http") else None,
        "musicTitle": music_title.strip() if isinstance(music_title, str) else None,
    }
    print(json.dumps(out))


if __name__ == "__main__":
    main()
