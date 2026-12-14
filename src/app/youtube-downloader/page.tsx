import type { Metadata } from "next";
import { SaveYoursApp } from "@/components/SaveYoursApp";

export const metadata: Metadata = {
  title: "Download Video YouTube & Shorts MP4 / MP3 Online",
  description:
    "Unduh video YouTube dan YouTube Shorts dalam format MP4 (360p, 720p, 1080p) atau audio MP3/M4A tanpa aplikasi.",
};

export default function YouTubeDownloaderPage() {
  return <SaveYoursApp activePlatform="youtube" />;
}
