import type { Metadata } from "next";
import { SaveYoursApp } from "@/components/SaveYoursApp";

export const metadata: Metadata = {
  title: "Download Video TikTok Tanpa Watermark HD",
  description:
    "Unduh video TikTok tanpa watermark dalam kualitas 1080p/720p MP4 atau ekstrak audio MP3 cukup dengan menempelkan tautan.",
};

export default function TikTokDownloaderPage() {
  return <SaveYoursApp activePlatform="tiktok" />;
}
