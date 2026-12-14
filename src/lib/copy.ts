import type { Locale } from "./types";

export const UI_COPY = {
  id: {
    navDownloader: "Pengunduh",
    navHowTo: "Cara pakai",
    navHistory: "Riwayat",
    navFaq: "FAQ",
    homeTitle: "Unduh video dan foto TikTok tanpa watermark.",
    homeSubtitle:
      "Tempel tautan video, link pendek vt.tiktok.com, atau foto slide TikTok. Simpan MP4 HD bersih, gambar JPG, atau audio MP3 tanpa login.",
    homePlaceholder:
      "Tempel tautan video atau foto slide TikTok (https://vt.tiktok.com/...)",
    pasteBtn: "Tempel",
    clearBtn: "Hapus",
    fetchBtn: "Ambil media",
    fetchingBtn: "Memeriksa...",
    trySamples: "Coba tautan contoh:",
    videoSampleChip: "Video TikTok",
    photoSampleChip: "Foto Slide TikTok",
    detectedPrefix: "Terdeteksi TikTok",
    demoBanner:
      "Mode contoh interaktif — menampilkan alur pratinjau dan unduhan penuh dengan berkas sampel aman.",
    tabVideo: "Video",
    tabAudio: "Audio",
    downloadBtn: "Unduh",
    downloadingBtn: "Menyimpan...",
    downloadedBtn: "Tersimpan",
    recommended: "Disarankan",
    muxBadge: "HD",
    noFormatsNote:
      "Metadata tautan berhasil dibaca, tetapi tidak ada stream unduhan langsung yang tersedia saat ini.",
    resetResult: "Cari tautan lain",
    adLabel: "Ruang iklan non-intrusif",
    adDesc:
      "SaveYours tetap gratis tanpa akun melalui slot iklan bersih yang terpisah dari tombol unduh.",
    featuresHeading: "Semua format TikTok dalam satu tempat",
    featuresSub:
      "Cukup satu kotak tautan untuk menyimpan video bersih, seluruh gambar dari postingan slide, hingga musik latarnya.",
    features: [
      {
        title: "Video Tanpa Watermark",
        format: "MP4 HD & SD",
        body: "Unduh video TikTok publik bersih tanpa logo watermark, lengkap dengan opsi ukuran file dan kualitas original.",
      },
      {
        title: "Foto & Foto Slide",
        format: "JPG Satuan & ZIP",
        body: "Simpan foto tunggal atau seluruh gambar dari postingan slide TikTok dalam resolusi tinggi, satu per satu atau sekaligus dalam ZIP.",
      },
      {
        title: "Audio & Musik Asli",
        format: "MP3",
        body: "Ekstrak langsung suara atau musik latar dari video maupun foto slide TikTok ke format MP3 siap pakai.",
      },
    ],
    stepsHeading: "Tiga langkah menyimpan dari TikTok",
    steps: [
      {
        num: "1",
        title: "Salin tautan TikTok",
        body: "Buka video atau foto slide di aplikasi TikTok, tekan tombol Bagikan, lalu pilih Salin tautan.",
      },
      {
        num: "2",
        title: "Tempel di SaveYours",
        body: "Tempelkan tautan ke kotak di atas. Teks tambahan dari aplikasi TikTok akan dibersihkan otomatis.",
      },
      {
        num: "3",
        title: "Pilih format dan unduh",
        body: "Pilih video MP4 tanpa watermark, unduh foto satuan/ZIP, atau simpan audio MP3 langsung ke perangkat Anda.",
      },
    ],
    historyHeading: "Riwayat unduhan di perangkat ini",
    historySub:
      "Disimpan hanya di browser Anda (localStorage). SaveYours tidak menyimpan riwayat tautan di server.",
    historyEmpty:
      "Belum ada unduhan tersimpan. Setelah Anda mengunduh video atau foto TikTok, daftar terakhir akan muncul di sini.",
    historyClear: "Bersihkan riwayat",
    historyReuse: "Buka lagi",
    faqHeading: "Pertanyaan umum",
    faqs: [
      {
        q: "Apakah SaveYours gratis dan perlu login TikTok?",
        a: "SaveYours 100% gratis dan tidak memerlukan login atau akun TikTok. Cukup tempel tautan publik lalu unduh langsung.",
      },
      {
        q: "Apakah video TikTok yang diunduh bebas watermark?",
        a: "Ya. SaveYours memprioritaskan berkas MP4 tanpa watermark kualitas HD/SD selain opsi video original dan audio MP3.",
      },
      {
        q: "Bisakah mengunduh foto dan foto slide (carousel) TikTok?",
        a: "Bisa. Tempel tautan postingan foto/slide TikTok, lalu Anda dapat mengunduh tiap gambar secara terpisah atau sekaligus dalam 1 berkas ZIP.",
      },
      {
        q: "Apakah SaveYours menyimpan salinan media yang saya unduh?",
        a: "Tidak. Media dialirkan langsung ke browser Anda tanpa disimpan secara permanen di server kami.",
      },
      {
        q: "Di mana berkas tersimpan setelah diunduh?",
        a: "Berkas otomatis masuk ke folder Downloads (Unduhan) bawaan browser di Android, iPhone (aplikasi Files), Windows, maupun macOS.",
      },
    ],
    footerDisclaimer:
      "SaveYours adalah alat utilitas independen dan tidak berafiliasi dengan TikTok atau ByteDance. Gunakan hanya untuk arsip pribadi dan hormati hak cipta kreator.",
    footerTerms: "Ketentuan Layanan",
    footerPrivacy: "Kebijakan Privasi",
    footerDmca: "DMCA",
    clipboardDenied:
      "Browser membatasi akses clipboard otomatis. Tekan Ctrl+V atau tempel manual di kotak tautan.",
    photoSingleLabel: "1 Foto",
    photoSlidesSuffix: "Slide Foto",
    photoDownloadOne: "Unduh foto",
    photoDownloadAllZip: "Unduh semua (ZIP)",
    photoZipPreparing: "Menyiapkan ZIP...",
    photoZipDone: "ZIP tersimpan",
    photoDownloadAudio: "Musik MP3",
  },
  en: {
    navDownloader: "Downloader",
    navHowTo: "How it works",
    navHistory: "History",
    navFaq: "FAQ",
    homeTitle: "Download TikTok videos and photos without watermark.",
    homeSubtitle:
      "Paste a TikTok video link, short vt.tiktok.com URL, or photo slideshow. Save clean HD MP4 video, JPG slides, or MP3 audio with no login.",
    homePlaceholder:
      "Paste a TikTok video or photo slideshow link (https://vt.tiktok.com/...)",
    pasteBtn: "Paste",
    clearBtn: "Clear",
    fetchBtn: "Fetch media",
    fetchingBtn: "Checking...",
    trySamples: "Try a sample link:",
    videoSampleChip: "TikTok Video",
    photoSampleChip: "TikTok Photo Slides",
    detectedPrefix: "TikTok detected",
    demoBanner:
      "Interactive sample mode — demonstrates the full preview and download flow using a safe local sample file.",
    tabVideo: "Video",
    tabAudio: "Audio",
    downloadBtn: "Download",
    downloadingBtn: "Saving...",
    downloadedBtn: "Saved",
    recommended: "Recommended",
    muxBadge: "HD",
    noFormatsNote:
      "Link metadata was resolved, but no direct media stream is available right now.",
    resetResult: "Check another link",
    adLabel: "Non-intrusive ad slot",
    adDesc:
      "SaveYours stays free without logins through clearly separated ad slots that never mimic download controls.",
    featuresHeading: "Every TikTok format in one place",
    featuresSub:
      "One link input handles clean watermark-free videos, full photo slideshows, and original background audio.",
    features: [
      {
        title: "Watermark-Free Video",
        format: "MP4 HD & SD",
        body: "Save public TikTok videos cleanly without watermarks, alongside original quality options.",
      },
      {
        title: "Photos & Slideshows",
        format: "Individual JPG & ZIP",
        body: "Download single photos or every image from a TikTok carousel individually or bundled in one ZIP file.",
      },
      {
        title: "Original Audio",
        format: "MP3",
        body: "Extract the sound or background track from any public TikTok video or slideshow directly to MP3.",
      },
    ],
    stepsHeading: "Three steps to save from TikTok",
    steps: [
      {
        num: "1",
        title: "Copy the TikTok link",
        body: "Open a public TikTok video or photo slideshow, tap Share, and select Copy link.",
      },
      {
        num: "2",
        title: "Paste into SaveYours",
        body: "Paste it into the bar above. Extra share caption text from the TikTok app is cleaned automatically.",
      },
      {
        num: "3",
        title: "Pick format and download",
        body: "Choose watermark-free MP4, individual or ZIP photos, or MP3 audio to save straight to your device.",
      },
    ],
    historyHeading: "Recent downloads on this device",
    historySub:
      "Stored locally in your browser (localStorage). SaveYours does not keep your link history on any server.",
    historyEmpty:
      "No recent downloads yet. TikTok videos or photos you save will appear here.",
    historyClear: "Clear history",
    historyReuse: "Load again",
    faqHeading: "Common questions",
    faqs: [
      {
        q: "Is SaveYours free and usable without a TikTok account?",
        a: "Yes. SaveYours is 100% free and requires no login. Just paste a public TikTok link and download.",
      },
      {
        q: "Are downloaded TikTok videos watermark-free?",
        a: "Yes. SaveYours prioritizes clean watermark-free HD/SD MP4 streams alongside original MP4 and MP3 audio.",
      },
      {
        q: "Can I download TikTok photos and photo slideshows?",
        a: "Yes. Paste a TikTok photo/slideshow link to download each image individually or all slides together in a single ZIP.",
      },
      {
        q: "Does SaveYours store copies of downloaded media?",
        a: "No. Media streams directly to your browser with zero permanent server storage.",
      },
      {
        q: "Where do downloaded files go?",
        a: "Files save to your browser's default Downloads folder on Android, iOS (Files app), Windows, or macOS.",
      },
    ],
    footerDisclaimer:
      "SaveYours is an independent utility and is not affiliated with TikTok or ByteDance. Use strictly for personal archiving and respect creator copyrights.",
    footerTerms: "Terms of Service",
    footerPrivacy: "Privacy Policy",
    footerDmca: "DMCA",
    clipboardDenied:
      "Browser blocked automatic clipboard access. Press Ctrl+V or paste directly into the link field.",
    photoSingleLabel: "1 Photo",
    photoSlidesSuffix: "Photo Slides",
    photoDownloadOne: "Download photo",
    photoDownloadAllZip: "Download all (ZIP)",
    photoZipPreparing: "Bundling ZIP...",
    photoZipDone: "ZIP saved",
    photoDownloadAudio: "Audio MP3",
  },
} as const;
