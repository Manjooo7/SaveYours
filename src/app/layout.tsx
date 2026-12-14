import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default:
      "SaveYours — Unduh Video & Foto TikTok, Instagram, YouTube & WhatsApp Channel dari Link",
    template: "%s | SaveYours",
  },
  description:
    "Unduh video dan foto slide publik dari TikTok tanpa watermark, Instagram Reels, YouTube MP4/MP3, dan WhatsApp Channel cukup dengan menempelkan tautan. Gratis, tanpa login.",
  keywords: [
    "download video online",
    "saveyours",
    "download tiktok tanpa watermark",
    "download foto slide tiktok",
    "download reels instagram",
    "download video youtube mp4",
    "download video whatsapp channel",
  ],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F7F8FA" },
    { media: "(prefers-color-scheme: dark)", color: "#0D1117" },
  ],
};

const THEME_INIT_SCRIPT = `(function(){try{var p=new URLSearchParams(window.location.search).get("theme");var s=localStorage.getItem("saveyours_theme_v1");var d=p==="dark"||p==="light"?p:(s==="dark"||s==="light"?s:(window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"));document.documentElement.dataset.theme=d;}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${jakarta.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
