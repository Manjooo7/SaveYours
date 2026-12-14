---
title: SaveYours
emoji: ⬇️
colorFrom: blue
colorTo: indigo
sdk: docker
app_port: 7860
---

# SaveYours

Website pengunduh video dan foto berbasis tautan untuk **TikTok** (video tanpa watermark, foto & foto slide + ZIP, serta galeri profil `@username`), **Instagram**, **YouTube**, dan **WhatsApp Channel** — tanpa login, mendukung **Night Mode**, multi-bahasa (**ID / EN**), dan siap monetisasi iklan non-intrusif.

## Menjalankan Lokal

```bash
npm install
pip install -U yt-dlp
npm run dev
```

Buka `http://localhost:3000`.

## Deploy Gratis Tanpa Kartu Kredit (Hugging Face Spaces — Docker)

1. Buka [huggingface.co/new-space](https://huggingface.co/new-space).
2. Isi nama Space (mis. `saveyours`), pilih **SDK: Docker** → **Blank**, pilih **CPU basic (Free)**, lalu klik **Create Space**.
3. Hubungkan atau push repo GitHub `Manjooo7/SaveYours` ke Space tersebut — seluruh fitur live (`yt-dlp`, profil TikTok, foto slide + ZIP) langsung aktif otomatis pada port `7860`.
