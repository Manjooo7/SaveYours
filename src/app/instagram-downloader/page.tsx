import type { Metadata } from "next";
import { SaveYoursApp } from "@/components/SaveYoursApp";

export const metadata: Metadata = {
  title: "Download Reels & Video Instagram HD dari Link",
  description:
    "Simpan Instagram Reels dan video feed publik dalam kualitas MP4 HD tanpa login cukup dari tautan.",
};

export default function InstagramDownloaderPage() {
  return <SaveYoursApp activePlatform="instagram" />;
}
