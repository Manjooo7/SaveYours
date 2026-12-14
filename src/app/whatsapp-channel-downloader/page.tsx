import type { Metadata } from "next";
import { SaveYoursApp } from "@/components/SaveYoursApp";

export const metadata: Metadata = {
  title: "Download Video WhatsApp Channel dari Link",
  description:
    "Unduh video publik dari postingan WhatsApp Channel lewat tautan. Catatan: WhatsApp Status dan chat pribadi terenkripsi E2EE tidak memiliki URL publik.",
};

export default function WhatsAppChannelDownloaderPage() {
  return <SaveYoursApp activePlatform="whatsapp" />;
}
