import type { Metadata } from "next";
import { LegalShell } from "@/components/LegalShell";

export const metadata: Metadata = {
  title: "Ketentuan Layanan",
};

export default function TermsPage() {
  return (
    <LegalShell title="Ketentuan Layanan" updatedAt="14 Desember 2026">
      <p>
        Dengan menggunakan SaveYours, Anda menyetujui bahwa layanan ini hanya
        digunakan sebagai alat bantu teknis untuk menyimpan media publik demi
        keperluan arsip pribadi dan non-komersial.
      </p>
      <h2 className="text-base font-bold text-[var(--ink-primary)]">
        1. Tanggung Jawab Hak Cipta
      </h2>
      <p>
        Pengguna bertanggung jawab penuh atas setiap tautan yang diproses dan
        memastikan kepemilikan izin dari pemegang hak cipta sebelum mengunduh
        atau mendistribusikan ulang konten apa pun.
      </p>
      <h2 className="text-base font-bold text-[var(--ink-primary)]">
        2. Konten yang Dilarang
      </h2>
      <p>
        SaveYours tidak mendukung pengunduhan konten berbayar, materi
        dilindungi DRM, konten akun privat, atau pesan terenkripsi end-to-end
        seperti chat dan Status WhatsApp pribadi.
      </p>
      <h2 className="text-base font-bold text-[var(--ink-primary)]">
        3. Pembatasan Penggunaan Otomatis
      </h2>
      <p>
        Penggunaan bot scraping massal atau eksploitasi bandwidth dibatasi
        melalui mekanisme rate-limiting demi menjaga keandalan layanan bagi
        seluruh pengguna.
      </p>
    </LegalShell>
  );
}
