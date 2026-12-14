import type { Metadata } from "next";
import { SaveYoursApp } from "@/components/SaveYoursApp";

export const metadata: Metadata = {
  title: "Download Video & Foto Slide TikTok Tanpa Watermark HD",
  description:
    "Unduh video TikTok tanpa watermark dalam kualitas HD MP4, foto slide JPG/ZIP, atau ekstrak audio MP3 cukup dengan menempelkan tautan.",
};

export default function TikTokDownloaderPage() {
  return <SaveYoursApp />;
}
