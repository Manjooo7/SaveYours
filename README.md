# SaveYours

Website pengunduh video dan foto berbasis tautan untuk **TikTok** (video tanpa watermark, foto & foto slide + ZIP, serta galeri profil `@username`), **Instagram**, **YouTube**, dan **WhatsApp Channel** — tanpa login, mendukung **Night Mode**, multi-bahasa (**ID / EN**), dan siap monetisasi iklan non-intrusif.

## Menjalankan Lokal

```bash
npm install
pip install -U yt-dlp
npm run dev
```

Buka `http://localhost:3000`.

## Deploy Gratis

1. **Render (Direkomendasikan — Mendukung `yt-dlp` Live Penuh)**
   - Buat **New Web Service** di [render.com](https://render.com), hubungkan repo GitHub ini, pilih runtime **Docker** (otomatis memakai `Dockerfile`), dan pilih paket **Free**.
   - Tambahkan environment variable `NEXT_PUBLIC_SITE_URL` dan `SAVEYOURS_TOKEN_SECRET`.
2. **Vercel (Gratis — Next.js Cepat)**
   - Impor repo ini di [vercel.com/new](https://vercel.com/new) untuk deploy instan (catatan: runtime serverless Vercel tidak menyertakan binary Python `yt-dlp`).
