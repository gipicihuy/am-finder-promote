# am-finder-promote

Video promosi untuk AM Preset Finder (amfinder.web.id). Dibuat dengan Remotion, 1080x1920, 30 fps, narasi TTS dan SFX sintetis.

## Render lewat GitHub Actions

1. Buka tab Actions, pilih Render promo video, lalu Run workflow.
2. Pilih suara (`id-ID-ArdiNeural` cowok, `id-ID-GadisNeural` cewek) dan kecepatan bicara.
3. Centang release kalau MP4 mau diterbitkan permanen di GitHub Releases.
4. Setelah selesai, unduh `am-finder-promo` dari bagian Artifacts. Isinya `promo.mp4` dan `contact-sheet.png`.

Narasi dibuat otomatis oleh `scripts/tts.py` (edge-tts), durasi tiap klip dibaca lalu timeline video menyesuaikan sendiri.

## Ubah isi

- Naskah dan penanda kata yang diwarnai ada di `src/script.json`. Field `say` adalah teks yang dibacakan, `parts` adalah teks yang tampil di caption (`hl` untuk kata beraksen).
- Tahapan video (Masalah, Langkah 1 sampai 3, Selesai) ada di `src/steps.ts`, chip tiap tahap di `src/chips.ts`.
- Isi layar HP ada di `src/screens`, scene penutup di `src/scenes`, warna dan font di `src/theme.ts`.
- Layar TikTok di awal video adalah rekaman layar asli di `public/tiktok/search.mp4` (30fps, tanpa suara). Ganti file itu untuk memakai rekaman lain. Kecepatannya menyesuaikan durasi narasi otomatis, lihat `src/screens/TiktokFlow.tsx`.
- Tampilan halaman AM Finder (header, tab URL Video / Cari Preset, kolom cari) mengikuti `app/globals.css` dan `components/Finder.tsx` di repo am-finder. Ukuran dan posisinya ada di `LAYOUT` dalam `src/screens/FinderPage.tsx`.
- SFX dibuat ulang dengan `npm run sfx`.

## Preview lokal

```bash
npm install
npm run studio
```

Tanpa narasi, preview memakai estimasi durasi dari `public/voice/manifest.json` dan tidak ada suara voice over.

## Aturan commit (untuk AI atau siapa pun yang mengerjakan repo ini)

Setiap commit harus atas nama pemilik repo:

```bash
git config user.name "gipicihuy"
git config user.email "gipicihuy@users.noreply.github.com"
```

- Jangan cantumkan nama AI di author, committer, pesan commit, atau trailer `Co-authored-by`.
- Pesan commit singkat dan polos, tanpa atribusi tool.
- Jangan force push dan jangan commit token atau secret.
