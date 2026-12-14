# Product Requirements Document (PRD) — SaveYours

| Metadata | Detail |
| :--- | :--- |
| **Nama Produk** | **SaveYours** |
| **Versi Dokumen** | v1.0 (MVP Specification) |
| **Tanggal** | 14 Desember 2026 |
| **Model Bisnis** | Gratis Berbasis Iklan (*Ad-Supported Utility*, Tanpa Login) |
| **Platform Target** | Web Responsif (Mobile-First & Desktop), SEO-Driven |
| **Bahasa** | Bahasa Indonesia (Default) & Bahasa Inggris (Sekunder) |

---

## 1. Ringkasan Eksekutif & Visi Produk

**SaveYours** adalah aplikasi web *link-based video downloader* yang memungkinkan pengguna mengunduh video dan audio dari **TikTok, Instagram, YouTube, dan WhatsApp Channel** hanya dengan menempelkan (*paste*) tautan publik—tanpa instalasi aplikasi tambahan, tanpa registrasi akun, dan tanpa tombol iklan palsu yang membingungkan.

Terinspirasi dari kesederhanaan alur cepat situs seperti `savefrom.co.id`, SaveYours membedakan diri melalui pengalaman antarmuka yang bersih, transparan terhadap keterbatasan teknis (khususnya privasi/enkripsi WhatsApp), deteksi platform otomatis dalam satu kotak input, serta kecepatan ekstraksi yang dioptimalkan untuk pengguna mobile di Indonesia.

### Visi Produk
Menjadi alat utilitas web pengunduh media lintas platform yang paling cepat, jujur, dan nyaman digunakan di perangkat mobile maupun desktop tanpa mengorbankan pengalaman pengguna demi agresivitas iklan.

### North Star Metric
**Successful Downloads per Daily Active User (SD/DAU)** — jumlah unduhan media yang benar-benar terselesaikan per pengguna aktif harian dengan tingkat keberhasilan ekstraksi (*Extraction Success Rate*) >= 95%.

---

## 2. Target Pengguna & Persona

| Persona | Profil Singkat | Kebutuhan Utama (*Jobs-to-be-Done*) | Pain Points Saat Ini |
| :--- | :--- | :--- | :--- |
| **1. Pengguna Mobile Kasual (ID)** | Usia 18–35 tahun, mayoritas menggunakan Android/iOS dengan koneksi 4G/5G. | Menyimpan video lucu, resep, atau klip edukasi dari TikTok/Reels/Shorts untuk ditonton ulang secara offline atau dibagikan kembali ke keluarga. | Situs downloader lain penuh pop-under, redirect paksa, dan tombol "Download" palsu dari iklan. |
| **2. Kreator & Admin Media Sosial** | Social media specialist, editor konten, freelancer UMKM. | Mengunduh video referensi resolusi HD (720p/1080p) atau TikTok tanpa watermark serta mengekstrak audio MP3 dengan cepat. | Sering gagal di link pendek (`vt.tiktok.com`), video YouTube 1080p tidak ada suara karena tidak di-muxing. |
| **3. Pelajar & Pekerja** | Mahasiswa, pengajar, pekerja remote. | Mengarsipkan video tutorial YouTube atau materi publik dari WhatsApp Channel untuk presentasi atau belajar offline. | Ukuran file tidak ditampilkan sebelum unduh; antarmuka desktop lambat dan berantakan. |

---

## 3. Ruang Lingkup Produk (In-Scope vs Out-of-Scope)

### 3.1 Matriks Dukungan Platform (MVP)

| Platform | Pola URL Didukung | Tipe Konten Publik | Format & Kualitas Output | Batasan / Catatan Teknis |
| :--- | :--- | :--- | :--- | :--- |
| **TikTok** | `tiktok.com/@.../video/...`, `vt.tiktok.com/...`, `vm.tiktok.com/...` | Video reguler | MP4 (Tanpa Watermark HD/SD), MP4 (Original), MP3 Audio | Mendukung auto-resolve HTTP redirect untuk short link & pembersihan teks share otomatis. |
| **Instagram** | `instagram.com/reel/...`, `instagram.com/p/...`, `instagram.com/tv/...` | Reels, Video Feed Publik | MP4 (HD/SD), MP3 Audio | Hanya akun **publik**. Akun privat atau Stories yang butuh login tidak didukung. |
| **YouTube** | `youtube.com/watch?v=...`, `youtu.be/...`, `youtube.com/shorts/...` | Video reguler & Shorts | MP4 (360p, 720p, 1080p*), WEBM, MP3 / M4A | *Resolusi 1080p+ menggunakan stream terpisah (DASH) dan membutuhkan muxing video+audio di server (FFmpeg). Batas durasi MVP: maksimal 60 menit. |
| **WhatsApp** | `whatsapp.com/channel/...` | Postingan video publik pada **WhatsApp Channel** (Beta) | MP4 (kualitas terbaik tersedia) | **WhatsApp Status & Chat Pribadi** berada di luar cakupan (*Out of Scope*) karena terlindungi *End-to-End Encryption* (E2EE) dan tidak memiliki URL publik. |

### 3.2 Out-of-Scope (MVP)
- Pengunduhan konten berbayar, dilindungi DRM (mis. YouTube Movies/Premium DRM), atau akun privat yang membutuhkan cookie/login pengguna.
- Pengunduhan WhatsApp Status dan pesan chat pribadi berbasis link.
- Pengunduhan batch / seluruh YouTube Playlist sekaligus (dijadwalkan pada fase lanjutan).
- Sistem registrasi akun pengguna, langganan berbayar, atau penyimpanan cloud permanen.

---

## 4. User Journey & Alur Interaksi

### 4.1 Alur Utama (Happy Path & Error Recovery)

```mermaid
flowchart LR
    A["Pengguna buka SaveYours"] --> B["Paste URL atau klik tombol Tempel"]
    B --> C{"Validasi & Deteksi Platform"}
    C -- "URL tidak valid / tidak didukung" --> D["Tampilkan error spesifik + contoh URL valid"]
    C -- "WhatsApp Status / Akun Privat" --> E["Jelaskan batasan privasi/E2EE secara transparan"]
    C -- "Valid (TikTok / IG / YT / WA Channel)" --> F["Fetch Metadata & Daftar Format"]
    F --> G["Tampilkan Preview (Thumbnail, Judul, Durasi, Pilihan Format)"]
    G --> H["Pengguna pilih kualitas (MP4 / MP3) & klik Unduh"]
    H --> I{"Perlu Muxing (mis. YT 1080p / MP3)?"}
    I -- "Tidak" --> J["Streaming / Proxy Download langsung ke browser"]
    I -- "Ya" --> K["Antrean Worker FFmpeg + Progress -> Stream Hasil"]
    J --> L["File tersimpan + masuk Riwayat Lokal browser"]
    K --> L
```

### 4.2 Prinsip Interaksi Kritis
- **Zero-Friction Landing**: Kotak input tautan langsung fokus dan terlihat penuh di layar pertama (*above the fold*) baik di mobile maupun desktop.
- **Smart Clipboard & Text Sanitizer**: Pengguna sering menyalin teks lengkap dari tombol "Share" TikTok atau WhatsApp (contoh: `"Lihat video ini! https://vt.tiktok.com/ZS.../"`). Input secara otomatis mengekstrak URL valid pertama dari teks yang ditempel.
- **Kejelasan Status**: Setiap aksi menampilkan status terukur (skeleton preview, indikator muxing, pesan error spesifik dengan solusi).

---

## 5. Kebutuhan Fungsional (Functional Requirements)

| ID | Fitur | Deskripsi | Acceptance Criteria (AC) | Prioritas |
| :--- | :--- | :--- | :--- | :--- |
| **FR-01** | Smart Link Input & Auto-Detect | Satu kolom input utama yang mendeteksi platform otomatis saat user menempel/mengetik URL. | 1. Tombol `Tempel` membaca clipboard via Clipboard API.<br>2. Teks share kotor otomatis dibersihkan menjadi URL valid.<br>3. Lencana platform (TikTok/IG/YT/WA) aktif < 100ms setelah input. | P0 |
| **FR-02** | Metadata Preview Card | Menampilkan pratinjau media sebelum user mengunduh. | Menampilkan thumbnail, judul video (terpotong rapi maks 2 baris), nama kreator/channel, durasi (`mm:ss`), dan badge platform. | P0 |
| **FR-03** | Pemilihan Format & Kualitas | Daftar pilihan format unduhan (Video MP4 / Audio MP3) lengkap dengan resolusi & estimasi ukuran file. | 1. Tab pemisah antara `Video` dan `Audio`.<br>2. TikTok menampilkan label jelas `Tanpa Watermark`.<br>3. Estimasi ukuran file ditampilkan dalam format tabular (`MB`). | P0 |
| **FR-04** | Direct Proxy Download & Muxing | Mengunduh file dengan nama file bersih (`SaveYours_<platform>_<slug>.mp4`) tanpa membuka tab video mentah. | Response mengirim header `Content-Disposition: attachment` sehingga browser langsung menyimpan file ke perangkat. | P0 |
| **FR-05** | Halaman Khusus per Platform (SEO) | Route terpisah untuk tiap platform yang berbagi komponen workbench yang sama. | Tersedia `/tiktok-downloader`, `/instagram-downloader`, `/youtube-downloader`, dan `/whatsapp-channel-downloader` dengan metadata SEO & panduan spesifik masing-masing. | P0 |
| **FR-06** | Penanganan Error Informatif | Pesan kesalahan spesifik tanpa istilah teknis mentah. | Membedakan error: URL tidak valid, konten privat/dihapus, durasi melebihi batas, batas WhatsApp E2EE, dan *rate limit* server. | P0 |
| **FR-07** | Riwayat Unduhan Lokal | Daftar unduhan terakhir disimpan hanya di browser user (`localStorage`). | Menyimpan maks 10 item terakhir (judul, platform, thumbnail, waktu), dapat dibuka ulang atau dihapus satu klik (`Bersihkan riwayat`). | P1 |
| **FR-08** | Multi-Bahasa (ID / EN) | Pengalih bahasa instan antara Bahasa Indonesia dan Bahasa Inggris. | Seluruh teks UI, label tombol, panduan, dan FAQ berubah konsisten tanpa reload berat. | P1 |
| **FR-09** | Mode Contoh Interaktif | Chip contoh URL untuk memudahkan pengguna baru mencoba alur pratinjau & unduh. | Klik chip contoh mengisi input dan menampilkan alur resolve lengkap (diberi label jelas jika menggunakan media contoh). | P1 |
| **FR-10** | Halaman Legal & DMCA | Halaman `Ketentuan Layanan`, `Kebijakan Privasi`, dan `DMCA Takedown`. | Dapat diakses dari footer setiap halaman dengan formulir/prosedur pelaporan konten terlarang. | P0 |

---

## 6. Desain UI/UX & Struktur Halaman

### 6.1 Identitas Visual & Sistem Desain
- **Arah Visual**: *Daylight Utility Instrument* — bersih, terang, cepat dipindai, tanpa dekorasi berlebihan atau *dark pattern*.
- **Palet Warna**:
  - Canvas: `#F7F8FA` (Cool Alabaster)
  - Surface / Panel: `#FFFFFF`
  - Border: `#DDE2EA`
  - Ink Primary: `#101828` | Ink Secondary: `#475467`
  - **Locked Accent (Tunggal)**: `#0F52FF` (Signal Cobalt) — hanya untuk CTA utama, status aktif, progress bar, dan focus ring.
- **Tipografi**: `Plus Jakarta Sans` untuk judul & antarmuka; `JetBrains Mono` khusus data tabular (durasi, resolusi, ukuran file, URL).
- **Skala Sudut (*Shape Lock*)**: Pill (`9999px`) untuk CTA utama & tag; `16px` untuk workbench & panel hasil; `10px` untuk tombol sekunder & baris format.

### 6.2 Struktur Halaman Utama
1. **Top Navigation Bar**: Logo **SaveYours**, navigasi 4 platform (`TikTok`, `Instagram`, `YouTube`, `WhatsApp`), dan switcher bahasa (`ID / EN`).
2. **Hero Utility Workbench**: Headline singkat, kotak input tautan presisi tinggi dengan deteksi platform otomatis, tombol `Tempel` & `Ambil video`, serta chip contoh cepat.
3. **Result Stage (Dinamis)**: Skeleton loader → Panel hasil asimetris (Preview kiri + Daftar format kanan) atau banner error yang jelas.
4. **Slot Iklan Non-Intrusif #1**: Berlabel jelas `Iklan`, terpisah secara visual dari tombol unduh agar tidak pernah menyesatkan pengguna.
5. **Matriks Platform & Batasan**: Penjelasan terstruktur mengenai tautan yang didukung per platform, termasuk penjelasan jujur mengenai WhatsApp Channel vs Status E2EE.
6. **Panduan 3 Langkah**: Urutan langkah `1. Salin tautan`, `2. Tempel di SaveYours`, `3. Pilih kualitas & simpan`.
7. **Riwayat Lokal & FAQ Akordeon**: Riwayat browser lokal + daftar pertanyaan umum dengan markup `FAQPage`.
8. **Footer Legal**: Tautan DMCA, Kebijakan Privasi, Ketentuan Layanan, serta pernyataan penggunaan pribadi (*personal use only*).

---

## 7. Strategi SEO, Pertumbuhan & Monetisasi Berbasis Iklan

### 7.1 Arsitektur SEO
- **Landing Page Spesifik Keyword**:
  - `/` → "Download Video Online dari Link"
  - `/tiktok-downloader` → "Download Video TikTok Tanpa Watermark HD"
  - `/instagram-downloader` → "Download Reels & Video Instagram HD"
  - `/youtube-downloader` → "Download Video YouTube MP4 & MP3 Online"
  - `/whatsapp-channel-downloader` → "Download Video WhatsApp Channel dari Link"
- **Teknis SEO**: Server-Side Rendering / Static Generation (Next.js App Router), `canonical` URL, `hreflang` (`id`, `en`), *Structured Data* JSON-LD (`WebApplication`, `HowTo`, `FAQPage`), target Core Web Vitals (`LCP < 2.0s`, `CLS < 0.1`, `INP < 200ms`).

### 7.2 Monetisasi Berbasis Iklan (Etis & Non-Intrusif)
- **Catatan Kebijakan Jaringan Iklan**: Google AdSense secara historis ketat/menolak situs *YouTube downloader*. Strategi monetisasi merekomendasikan jaringan iklan alternatif yang ramah utilitas (mis. **Ezoic/Mediavine untuk konten edukasi**, **Monetag/Adsterra banner bersih tanpa pop-under agresif**, **Propeller/Direct Sponsorship**, atau **Carbon/Native Ads**).
- **Aturan UX Iklan (Wajib)**:
  - Dilarang keras menampilkan iklan menyerupai tombol "Download" (*anti-fake button policy*).
  - Maksimal 2 slot display pada viewport utama + 1 banner *sticky bottom* di mobile yang wajib memiliki tombol tutup (`×`).
  - Reservasi tinggi minimum (`min-height`) pada container iklan untuk mencegah *Cumulative Layout Shift* (CLS).

---

## 8. Arsitektur Sistem & Rekomendasi Tech Stack

### 8.1 Diagram Arsitektur High-Level

```mermaid
flowchart TD
    U["User Browser (Mobile / Desktop)"] --> CDN["Cloudflare CDN, WAF & Turnstile"]
    CDN --> FE["Next.js App Router (SSR / SEO + BFF API)"]
    FE --> RL["Redis (Rate Limiter, Metadata Cache TTL 5m, Job Queue)"]
    FE --> W1["Extraction Worker (Python / Node + yt-dlp & Platform Parsers)"]
    W1 --> PX["Rotating ISP / Residential Proxy Pool"]
    PX --> EXT["Platform Sumber (TikTok, IG, YouTube, WA Channel)"]
    W1 --> FFM["FFmpeg Muxing / Audio Worker (YT 1080p DASH & MP3)"]
    FFM --> ST["Streaming Proxy / Ephemeral Temp Storage (Auto-Delete <= 15m)"]
    ST --> U
```

### 8.2 Rekomendasi Tech Stack

| Layer | Teknologi Direkomendasikan | Alasan Pemilihan |
| :--- | :--- | :--- |
| **Frontend & SEO** | Next.js (App Router), TypeScript, Tailwind CSS, Lucide Icons | SSR/SSG optimal untuk SEO keyword per platform, *code-splitting* otomatis, performa tinggi di mobile. |
| **API / BFF** | Next.js Route Handlers (MVP) → Fastify / Go Gateway (Scale) | Cepat dibangun pada MVP dan mudah dipisahkan ke microservice saat trafik tinggi. |
| **Extraction Engine** | Python Worker + `yt-dlp` (update berkala) + Parser spesifik | `yt-dlp` memiliki komunitas pemeliharaan tercepat terhadap perubahan *signature* YouTube/TikTok/IG. |
| **Media Processing** | FFmpeg (Containerized Worker) | Dibutuhkan untuk menggabungkan stream video+audio DASH YouTube 1080p+ dan ekstraksi MP3. |
| **Cache & Queue** | Redis (Upstash / Managed Redis) + BullMQ / Celery | Mengurangi beban ekstraksi berulang untuk URL viral (cache 5 menit) dan mengelola antrean FFmpeg. |
| **Edge & Proteksi** | Cloudflare CDN, WAF, Adaptive Turnstile | Melindungi dari bot scraper, DDoS, serta mempercepat pengiriman aset statis di Asia Tenggara. |

### 8.3 Kontrak API Internal Utama

#### 1. `POST /api/v1/resolve`
Memvalidasi tautan, mendeteksi platform, dan mengembalikan metadata beserta opsi format unduhan.
- **Request**:
  ```json
  { "url": "https://vt.tiktok.com/ZSxxxx/" }
  ```
- **Response (`200 OK`)**:
  ```json
  {
    "id": "res_9a81f2",
    "platform": "tiktok",
    "sourceUrl": "https://www.tiktok.com/@creator/video/734...",
    "title": "Tutorial Sinematografi HP 60 Detik",
    "author": "@studiokreatif",
    "durationSeconds": 58,
    "thumbnailUrl": "https://...",
    "isDemo": false,
    "formats": [
      {
        "formatId": "mp4-hd-nowm",
        "kind": "video",
        "container": "mp4",
        "qualityLabel": "1080p HD",
        "note": "Tanpa Watermark",
        "fileSizeBytes": 14820112,
        "requiresMuxing": false,
        "downloadToken": "signed_ephemeral_token"
      }
    ]
  }
  ```

#### 2. `GET /api/v1/download?token=...&filename=...`
Melakukan *streaming proxy* aman dengan header `Content-Disposition: attachment` tanpa menyimpan file secara permanen (*zero-retention*).

---

## 9. Kebutuhan Non-Fungsional (NFR)

- **Performa**:
  - Waktu resolve metadata (p95): **<= 3,0 detik** (non-cached), **<= 300 ms** (cached).
  - *Time-to-First-Byte* (TTFB) halaman SSR: **<= 400 ms** dari edge Indonesia/Singapura.
- **Skalabilitas**:
  - Worker ekstraksi & FFmpeg mendukung *horizontal auto-scaling* berdasarkan kedalaman antrean Redis.
  - Streaming *chunked* langsung dari upstream/worker ke klien agar penggunaan RAM server tetap rendah (tidak memuat penuh file ke memori).
- **Reliabilitas**:
  - Target ketersediaan (*uptime*): **99,5%**.
  - *Graceful Degradation*: Jika satu platform sedang mengalami perubahan *upstream* (mis. Instagram membatasi sementara), 3 platform lain tetap berfungsi penuh dengan status pemberitahuan di halaman terkait.
- **Retensi Data**:
  - *Zero-Storage Policy*: File sementara hasil muxing wajib dihapus otomatis maksimal **15 menit** setelah selesai.

---

## 10. Keamanan, Anti-Abuse & Kepatuhan Hukum

1. **Proteksi SSRF (Server-Side Request Forgery)**:
   - Validasi ketat *allowlist* hostname (`tiktok.com`, `vt.tiktok.com`, `vm.tiktok.com`, `instagram.com`, `youtube.com`, `youtu.be`, `m.youtube.com`, `whatsapp.com`).
   - Tolak IP privat/loopback (`127.0.0.0/8`, `10.0.0.0/8`, `169.254.169.254`, IPv6 internal) termasuk setelah mengikuti HTTP redirect.
2. **Rate Limiting & Anti-Bot**:
   - Maksimal **15 permintaan resolve / menit / IP** dan batas unduhan paralel per klien.
   - Challenge Cloudflare Turnstile hanya dipicu secara adaptif ketika pola bot terdeteksi agar pengguna normal tetap bebas hambatan.
3. **Privasi**:
   - Tidak mengumpulkan data akun, cookie media sosial pengguna, maupun log riwayat URL jangka panjang di server.
4. **Kepatuhan Hak Cipta & DMCA**:
   - Disclaimer jelas bahwa SaveYours adalah alat bantu teknis untuk arsip/penggunaan pribadi (*personal, non-commercial use*) dan pengguna bertanggung jawab penuh atas hak cipta konten yang diunduh.
   - Mekanisme **URL / Channel Blocklist** untuk menanggapi permintaan penghapusan (*DMCA Takedown*) dalam <= 48 jam.

---

## 11. Analitik, KPI & Metrik Keberhasilan

| Kategori | Metrik | Target MVP (90 Hari) |
| :--- | :--- | :--- |
| **Keandalan Teknis** | Extraction Success Rate (per platform) | >= 95% (TT/IG/YT), >= 85% (WA Channel Beta) |
| **Konversi Funnel** | Paste URL → Resolve → Klik Unduh | >= 70% konversi dari Resolve ke Unduh |
| **Pertumbuhan Organik** | Trafik organik SEO Indonesia (bulanan) | 25.000+ kunjungan/bulan |
| **Pengalaman Pengguna** | Bounce Rate / CLS / LCP | CLS < 0.1, LCP < 2.0s |
| **Monetisasi** | Ad Viewability & RPM | Viewability >= 65% tanpa lonjakan keluhan UX |

---

## 12. Analisis Risiko & Mitigasi

| Risiko | Dampak | Probabilitas | Strategi Mitigasi |
| :--- | :--- | :--- | :--- |
| Perubahan struktur/API TikTok, IG, atau YouTube | Tinggi | Tinggi | Gunakan arsitektur modular *per-platform extractor*, auto-update `yt-dlp`, dan *synthetic health check* setiap 15 menit. |
| Pemblokiran IP server oleh Meta/YouTube | Tinggi | Tinggi | Gunakan rotasi ISP/residential proxy pool + Redis caching untuk URL populer. |
| Lonjakan biaya bandwidth (*egress*) | Menengah | Tinggi | Prioritaskan *direct signed URL redirect* bila memungkinkan; batasi durasi/ukuran file untuk proxy & muxing (maks 60 menit / 250 MB di MVP). |
| Keterbatasan teknis WhatsApp Channel/Status | Menengah | Sedang | Komunikasikan secara transparan sejak di UI bahwa hanya tautan publik WhatsApp Channel yang didukung, bukan Status/chat pribadi. |
| Penolakan jaringan iklan | Menengah | Sedang | Siapkan 2–3 jaringan iklan alternatif yang ramah situs utilitas dan pertahankan kualitas konten halaman SEO. |

---

## 13. Roadmap Implementasi

### Phase 1 — MVP (Minggu 1–4)
- Web app responsif Next.js (Bahasa Indonesia & Inggris).
- Workbench input pintar + auto-detect untuk TikTok, Instagram, YouTube, dan WhatsApp Channel (Beta).
- API `/api/v1/resolve` & `/api/v1/download` lengkap dengan validasi SSRF dan proteksi rate limit.
- 4 halaman landing SEO per platform, riwayat lokal browser, halaman legal (DMCA/Privasi/Ketentuan), dan slot iklan non-intrusif.

### Phase 2 — Growth & Media Pipeline (Minggu 5–8)
- Cluster worker Python (`yt-dlp`) + FFmpeg untuk muxing YouTube 1080p/4K & ekstraksi audio MP3 320kbps.
- Dukungan Instagram Carousel multi-item & TikTok Slideshow.
- Dashboard internal *extractor health monitoring* & peringatan otomatis ke Slack/Telegram jika tingkat sukses turun < 90%.

### Phase 3 — Expansion (Minggu 9–12)
- **Progressive Web App (PWA)** dengan dukungan *Android Web Share Target* (pengguna bisa menekan "Share → SaveYours" langsung dari aplikasi TikTok/YouTube).
- Ekspansi platform publik tambahan (Facebook, X/Twitter, Threads).
- Utilitas *client-side* lokal (kompresor & pemotong video untuk WhatsApp Status berbasis WebAssembly/FFmpeg.wasm tanpa upload ke server).
