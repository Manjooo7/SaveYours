import type { Metadata } from "next";
import { LegalShell } from "@/components/LegalShell";

export const metadata: Metadata = {
  title: "Kebijakan Privasi",
};

export default function PrivacyPage() {
  return (
    <LegalShell title="Kebijakan Privasi" updatedAt="14 Desember 2026">
      <p>
        SaveYours dirancang tanpa akun dan tanpa penyimpanan media permanen.
        Kami meminimalkan data teknis yang diproses agar privasi pengguna tetap
        terjaga.
      </p>
      <h2 className="text-base font-bold text-[var(--ink-primary)]">
        1. Tanpa Akun & Tanpa Cookie Media Sosial
      </h2>
      <p>
        Kami tidak meminta login, kata sandi, maupun sesi media sosial Anda.
        Riwayat unduhan terakhir disimpan sepenuhnya di penyimpanan lokal
        browser Anda (localStorage) dan dapat dihapus kapan saja.
      </p>
      <h2 className="text-base font-bold text-[var(--ink-primary)]">
        2. Kebijakan Zero-Retention Media
      </h2>
      <p>
        SaveYours tidak menyimpan salinan permanen video yang Anda unduh. File
        sementara yang dibuat untuk proses penggabungan audio-video (muxing)
        dihapus otomatis dalam waktu maksimal 15 menit.
      </p>
      <h2 className="text-base font-bold text-[var(--ink-primary)]">
        3. Keamanan & Pembatasan Trafik
      </h2>
      <p>
        Alamat IP sementara dapat diproses di memori untuk mencegah
        penyalahgunaan (rate limiting) tanpa disimpan sebagai profil pelacakan
        jangka panjang.
      </p>
    </LegalShell>
  );
}
