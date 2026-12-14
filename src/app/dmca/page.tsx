import type { Metadata } from "next";
import { LegalShell } from "@/components/LegalShell";

export const metadata: Metadata = {
  title: "Kebijakan DMCA & Pelaporan Hak Cipta",
};

export default function DmcaPage() {
  return (
    <LegalShell
      title="Kebijakan DMCA & Pelaporan Hak Cipta"
      updatedAt="14 Desember 2026"
    >
      <p>
        SaveYours menghormati hak kekayaan intelektual para kreator dan
        pemegang hak cipta. SaveYours tidak menghosting file video publik dari
        platform pihak ketiga di server kami.
      </p>
      <h2 className="text-base font-bold text-[var(--ink-primary)]">
        Prosedur Pemblokiran Tautan (URL / Channel Blocklist)
      </h2>
      <p>
        Jika Anda adalah pemilik hak cipta atau perwakilan resmi yang ingin
        memblokir tautan video atau kanal tertentu agar tidak dapat diproses
        oleh SaveYours, kirimkan detail berikut ke tim kepatuhan kami:
      </p>
      <ul className="list-disc pl-5 space-y-1.5">
        <li>URL spesifik atau profil kanal sumber yang ingin diblokir.</li>
        <li>Bukti kepemilikan hak cipta atau surat kuasa resmi.</li>
        <li>Informasi kontak resmi untuk konfirmasi penyelesaian.</li>
      </ul>
      <p>
        Setiap laporan valid akan ditinjau dan dimasukkan ke daftar blokir
        dalam waktu maksimal 48 jam kerja.
      </p>
    </LegalShell>
  );
}
