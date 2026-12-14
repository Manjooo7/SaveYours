import type { Locale, PlatformId } from "./types";

export interface PlatformPageContent {
  slug: string;
  name: string;
  title: Record<Locale, string>;
  subtitle: Record<Locale, string>;
  placeholder: Record<Locale, string>;
  capabilities: Record<Locale, string>;
  formatsSummary: Record<Locale, string>;
  limitation: Record<Locale, string>;
  sampleLabel: Record<Locale, string>;
}

export const PLATFORM_DATA: Record<PlatformId, PlatformPageContent> = {
  tiktok: {
    slug: "/tiktok-downloader",
    name: "TikTok",
    title: {
      id: "Unduh video, foto, dan slide TikTok tanpa watermark.",
      en: "Download TikTok videos, photos, and slideshows without watermark.",
    },
    subtitle: {
      id: "Tempel tautan video, foto slide (/photo/...), link pendek vt.tiktok.com, atau profil tiktok.com/@username untuk melihat dan mengunduh semuanya.",
      en: "Paste a video link, photo slideshow (/photo/...), short vt.tiktok.com URL, or profile tiktok.com/@username to browse and save everything.",
    },
    placeholder: {
      id: "Tempel tautan video, foto slide, atau profil TikTok (@username)...",
      en: "Paste a TikTok video, photo slideshow, or profile link (@username)...",
    },
    capabilities: {
      id: "Video tunggal tanpa watermark, foto & foto slide (unduh satuan atau ZIP), serta daftar semua konten dari profil TikTok (@username).",
      en: "Watermark-free videos, single photos & multi-slide carousels (individual or ZIP), plus full TikTok profile browsing (@username).",
    },
    formatsSummary: {
      id: "MP4 1080p/720p Tanpa Watermark, JPG Foto/Slide (+ ZIP), MP3",
      en: "MP4 1080p/720p No Watermark, JPG Photos/Slides (+ ZIP), MP3",
    },
    limitation: {
      id: "Hanya untuk video dari akun TikTok yang bersifat publik.",
      en: "Works only for videos posted on public TikTok accounts.",
    },
    sampleLabel: {
      id: "TikTok",
      en: "TikTok",
    },
  },
  instagram: {
    slug: "/instagram-downloader",
    name: "Instagram",
    title: {
      id: "Unduh Reels dan video Instagram lewat link.",
      en: "Download Instagram Reels and videos by link.",
    },
    subtitle: {
      id: "Salin tautan Reels atau video feed publik dari Instagram, lalu simpan langsung dalam kualitas HD.",
      en: "Copy a public Reels or feed video link from Instagram and save it straight to your device in HD.",
    },
    placeholder: {
      id: "Tempel tautan Instagram (contoh: https://www.instagram.com/reel/...)",
      en: "Paste an Instagram link (e.g. https://www.instagram.com/reel/...)",
    },
    capabilities: {
      id: "Instagram Reels, video feed publik, dan postingan IGTV yang dapat diakses tanpa login.",
      en: "Instagram Reels, public feed videos, and IGTV posts accessible without login.",
    },
    formatsSummary: {
      id: "MP4 1080p/720p HD, Audio MP3",
      en: "MP4 1080p/720p HD, MP3 Audio",
    },
    limitation: {
      id: "Akun privat dan Stories yang memerlukan sesi login tidak didukung.",
      en: "Private accounts and login-gated Stories are not supported.",
    },
    sampleLabel: {
      id: "Instagram Reels",
      en: "Instagram Reels",
    },
  },
  youtube: {
    slug: "/youtube-downloader",
    name: "YouTube",
    title: {
      id: "Unduh video YouTube dan Shorts dalam MP4 atau MP3.",
      en: "Download YouTube videos and Shorts in MP4 or MP3.",
    },
    subtitle: {
      id: "Mendukung tautan youtube.com, youtu.be, dan YouTube Shorts dengan pilihan resolusi dan ukuran file yang jelas.",
      en: "Supports youtube.com, youtu.be, and YouTube Shorts with clear resolution and file-size choices.",
    },
    placeholder: {
      id: "Tempel tautan YouTube atau Shorts (contoh: https://youtu.be/...)",
      en: "Paste a YouTube or Shorts link (e.g. https://youtu.be/...)",
    },
    capabilities: {
      id: "Video reguler, YouTube Shorts, dan tautan singkat youtu.be hingga durasi 60 menit.",
      en: "Standard videos, YouTube Shorts, and youtu.be short links up to 60 minutes long.",
    },
    formatsSummary: {
      id: "MP4 (360p, 720p, 1080p), WEBM, MP3 / M4A",
      en: "MP4 (360p, 720p, 1080p), WEBM, MP3 / M4A",
    },
    limitation: {
      id: "Video 1080p+ memerlukan muxing FFmpeg di worker server; konten DRM tidak didukung.",
      en: "1080p+ video requires server FFmpeg muxing; DRM-protected movies are not supported.",
    },
    sampleLabel: {
      id: "YouTube",
      en: "YouTube",
    },
  },
  whatsapp: {
    slug: "/whatsapp-channel-downloader",
    name: "WhatsApp",
    title: {
      id: "Unduh video publik dari WhatsApp Channel.",
      en: "Download public videos from WhatsApp Channels.",
    },
    subtitle: {
      id: "Tempel tautan postingan WhatsApp Channel publik (whatsapp.com/channel/...). Status dan chat pribadi tidak memiliki URL publik karena enkripsi E2EE.",
      en: "Paste a public WhatsApp Channel post link (whatsapp.com/channel/...). Private chats and Status have no public URLs due to E2EE.",
    },
    placeholder: {
      id: "Tempel tautan WhatsApp Channel (whatsapp.com/channel/...)",
      en: "Paste a WhatsApp Channel link (whatsapp.com/channel/...)",
    },
    capabilities: {
      id: "Postingan video publik pada WhatsApp Channel (Beta) yang dibagikan lewat tautan saluran.",
      en: "Public video updates on WhatsApp Channels (Beta) shared via channel URLs.",
    },
    formatsSummary: {
      id: "MP4 (kualitas terbaik tersedia), Audio MP3",
      en: "MP4 (best available quality), MP3 Audio",
    },
    limitation: {
      id: "WhatsApp Status dan chat pribadi terenkripsi end-to-end dan tidak dapat diunduh lewat link.",
      en: "WhatsApp Status and private chats are end-to-end encrypted and cannot be downloaded by link.",
    },
    sampleLabel: {
      id: "WhatsApp Channel",
      en: "WhatsApp Channel",
    },
  },
};

export const UI_COPY = {
  id: {
    homeTitle: "Unduh video cukup dari link.",
    homeSubtitle:
      "Tempel tautan video atau profil TikTok (@username), Instagram, YouTube, maupun WhatsApp Channel. Tanpa login, tanpa tombol jebakan.",
    homePlaceholder:
      "Tempel tautan video atau profil TikTok (@username), IG, YouTube, WA Channel...",
    pasteBtn: "Tempel",
    clearBtn: "Hapus",
    fetchBtn: "Ambil video",
    fetchingBtn: "Memeriksa...",
    trySamples: "Coba tautan contoh:",
    detectedPrefix: "Terdeteksi",
    demoBanner:
      "Mode contoh interaktif — menampilkan alur pratinjau dan unduhan penuh dengan berkas sampel aman.",
    tabVideo: "Video",
    tabAudio: "Audio",
    downloadBtn: "Unduh",
    downloadingBtn: "Menyimpan...",
    downloadedBtn: "Tersimpan",
    recommended: "Disarankan",
    muxBadge: "Muxed HD",
    noFormatsNote:
      "Metadata tautan berhasil dibaca, tetapi tidak ada stream unduhan langsung yang tersedia dari lingkungan server saat ini.",
    resetResult: "Cari tautan lain",
    adLabel: "Ruang iklan non-intrusif",
    adDesc:
      "SaveYours tetap gratis tanpa akun melalui slot iklan bersih yang terpisah dari tombol unduh.",
    platformsHeading: "Platform yang didukung dan batasannya",
    platformsSub:
      "Satu kotak input mengenali empat sumber utama secara otomatis. Kami mencantumkan batasan teknis secara terbuka agar Anda tidak membuang waktu.",
    formatCol: "Format",
    noteCol: "Batasan",
    stepsHeading: "Tiga langkah menyimpan video",
    steps: [
      {
        num: "1",
        title: "Salin tautan",
        body: "Buka video di TikTok, Instagram, YouTube, atau WhatsApp Channel lalu tekan Bagikan dan pilih Salin tautan.",
      },
      {
        num: "2",
        title: "Tempel di SaveYours",
        body: "Tempelkan tautan ke kotak di atas. Teks tambahan dari aplikasi akan dibersihkan otomatis sebelum diperiksa.",
      },
      {
        num: "3",
        title: "Pilih kualitas dan unduh",
        body: "Tinjau pratinjau video dan ukuran berkas, lalu klik Unduh untuk menyimpan langsung ke perangkat Anda.",
      },
    ],
    historyHeading: "Riwayat unduhan di perangkat ini",
    historySub:
      "Disimpan hanya di browser Anda (localStorage). SaveYours tidak menyimpan riwayat tautan di server.",
    historyEmpty:
      "Belum ada unduhan tersimpan. Setelah Anda mengunduh video, daftar terakhir akan muncul di sini.",
    historyClear: "Bersihkan riwayat",
    historyReuse: "Buka lagi",
    faqHeading: "Pertanyaan umum",
    faqs: [
      {
        q: "Apakah SaveYours gratis dan perlu membuat akun?",
        a: "SaveYours sepenuhnya gratis dan langsung bisa dipakai tanpa login atau registrasi. Layanan didukung oleh slot iklan bersih yang selalu terpisah dari tombol unduh.",
      },
      {
        q: "Kenapa WhatsApp Status dan chat pribadi tidak bisa diunduh lewat link?",
        a: "WhatsApp melindungi Status dan pesan pribadi dengan enkripsi end-to-end serta tidak menyediakan alamat URL publik. Oleh karena itu, unduhan berbasis link hanya berlaku untuk postingan publik di WhatsApp Channel (whatsapp.com/channel/...).",
      },
      {
        q: "Apakah video TikTok yang diunduh bebas watermark?",
        a: "Ya. Untuk tautan video TikTok publik, SaveYours memprioritaskan berkas MP4 tanpa watermark dalam kualitas HD/SD selain opsi original dan audio MP3.",
      },
      {
        q: "Apakah SaveYours menyimpan salinan video yang saya unduh?",
        a: "Tidak. Media dialirkan langsung ke perangkat Anda. Jika server perlu menggabungkan video dan audio (muxing YouTube 1080p), berkas sementara dihapus otomatis maksimal dalam 15 menit.",
      },
      {
        q: "Di mana berkas video tersimpan setelah diunduh?",
        a: "Berkas otomatis masuk ke folder Downloads (Unduhan) bawaan browser Anda di Android, iPhone (aplikasi Files), Windows, maupun macOS.",
      },
    ],
    footerDisclaimer:
      "SaveYours adalah alat utilitas independen dan tidak berafiliasi dengan TikTok, Meta (Instagram/WhatsApp), maupun YouTube. Gunakan hanya untuk arsip pribadi dan hormati hak cipta pembuat konten.",
    footerTerms: "Ketentuan Layanan",
    footerPrivacy: "Kebijakan Privasi",
    footerDmca: "DMCA",
    clipboardDenied:
      "Browser membatasi akses clipboard otomatis. Tekan Ctrl+V atau tempel manual di kotak tautan.",
    allPlatformsNav: "Semua",
    profileSampleChip: "Profil TikTok",
    profileBadge: "Profil TikTok",
    profileLoadedCount: "video dimuat",
    profileQuickDownload: "Unduh MP4",
    profileFormatsBtn: "Format",
    profileLoadMore: "Muat 12 video lainnya",
    profileLoadingMore: "Memuat video...",
    profileBackToGrid: "Kembali ke daftar profil",
    profileOpenTikTok: "Buka profil",
    profileNoCaption: "Tanpa keterangan",
    photoSampleChip: "Foto Slide TikTok",
    photoSingleLabel: "1 Foto",
    photoSlidesSuffix: "Slide Foto",
    photoDownloadOne: "Unduh foto",
    photoDownloadAllZip: "Unduh semua (ZIP)",
    photoZipPreparing: "Menyiapkan ZIP...",
    photoZipDone: "ZIP tersimpan",
    photoDownloadAudio: "Musik MP3",
    profileViewPhotos: "Lihat foto",
  },
  en: {
    homeTitle: "Download video from a single link.",
    homeSubtitle:
      "Paste a video or TikTok profile link (@username), Instagram, YouTube, or WhatsApp Channel. No account, no deceptive buttons.",
    homePlaceholder:
      "Paste a video or TikTok profile (@username), IG, YouTube, or WA Channel link...",
    pasteBtn: "Paste",
    clearBtn: "Clear",
    fetchBtn: "Fetch video",
    fetchingBtn: "Checking...",
    trySamples: "Try a sample link:",
    detectedPrefix: "Detected",
    demoBanner:
      "Interactive sample mode — demonstrates the full preview and download flow using a safe local sample file.",
    tabVideo: "Video",
    tabAudio: "Audio",
    downloadBtn: "Download",
    downloadingBtn: "Saving...",
    downloadedBtn: "Saved",
    recommended: "Recommended",
    muxBadge: "Muxed HD",
    noFormatsNote:
      "Link metadata was resolved, but no direct media stream is available from this local server environment.",
    resetResult: "Check another link",
    adLabel: "Non-intrusive ad slot",
    adDesc:
      "SaveYours stays free without logins through clearly separated ad slots that never mimic download controls.",
    platformsHeading: "Supported platforms and honest limits",
    platformsSub:
      "One input field detects all four sources automatically. Technical boundaries are stated upfront so you never hit dead ends.",
    formatCol: "Formats",
    noteCol: "Limit",
    stepsHeading: "Three steps to save a video",
    steps: [
      {
        num: "1",
        title: "Copy the link",
        body: "Open a public video on TikTok, Instagram, YouTube, or a WhatsApp Channel, tap Share, and copy the URL.",
      },
      {
        num: "2",
        title: "Paste into SaveYours",
        body: "Paste it into the input bar above. Extra share caption text is stripped automatically before checking.",
      },
      {
        num: "3",
        title: "Pick quality and download",
        body: "Review the preview and file size, then click Download to save directly to your device.",
      },
    ],
    historyHeading: "Recent downloads on this device",
    historySub:
      "Stored locally in your browser (localStorage). SaveYours does not keep your link history on any server.",
    historyEmpty:
      "No recent downloads yet. Items you save will appear here for quick access.",
    historyClear: "Clear history",
    historyReuse: "Load again",
    faqHeading: "Common questions",
    faqs: [
      {
        q: "Is SaveYours free and usable without an account?",
        a: "Yes. SaveYours is completely free and requires no login. It is funded by clearly labeled ads separated from download actions.",
      },
      {
        q: "Why can't WhatsApp Status or private chats be downloaded by link?",
        a: "WhatsApp protects private chats and Status with end-to-end encryption and does not expose public URLs. Link downloading only applies to public WhatsApp Channel posts (whatsapp.com/channel/...).",
      },
      {
        q: "Are TikTok downloads watermark-free?",
        a: "Yes. For public TikTok videos, SaveYours prioritizes clean watermark-free MP4 streams in HD/SD alongside original MP4 and MP3 audio.",
      },
      {
        q: "Does SaveYours keep copies of downloaded videos?",
        a: "No. Media streams directly to your browser. Any temporary server muxing output (such as 1080p DASH merges) is purged automatically within 15 minutes.",
      },
      {
        q: "Where do downloaded files go?",
        a: "Files save to your browser's default Downloads folder on Android, iOS (Files app), Windows, or macOS.",
      },
    ],
    footerDisclaimer:
      "SaveYours is an independent utility and is not affiliated with TikTok, Meta (Instagram/WhatsApp), or YouTube. Use strictly for personal archiving and respect creator copyrights.",
    footerTerms: "Terms of Service",
    footerPrivacy: "Privacy Policy",
    footerDmca: "DMCA",
    clipboardDenied:
      "Browser blocked automatic clipboard access. Press Ctrl+V or paste directly into the link field.",
    allPlatformsNav: "All",
    profileSampleChip: "TikTok Profile",
    profileBadge: "TikTok Profile",
    profileLoadedCount: "videos loaded",
    profileQuickDownload: "Download MP4",
    profileFormatsBtn: "Formats",
    profileLoadMore: "Load 12 more videos",
    profileLoadingMore: "Loading videos...",
    profileBackToGrid: "Back to profile grid",
    profileOpenTikTok: "Open profile",
    profileNoCaption: "Untitled video",
    photoSampleChip: "TikTok Photo Slides",
    photoSingleLabel: "1 Photo",
    photoSlidesSuffix: "Photo Slides",
    photoDownloadOne: "Download photo",
    photoDownloadAllZip: "Download all (ZIP)",
    photoZipPreparing: "Bundling ZIP...",
    photoZipDone: "ZIP saved",
    photoDownloadAudio: "Audio MP3",
    profileViewPhotos: "View photos",
  },
} as const;
