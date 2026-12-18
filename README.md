# am-finder-promote

Video promosi untuk AM Preset Finder (amfinder.web.id). Dibuat dengan Remotion, 1080x1920, 30 fps, narasi TTS dan SFX sintetis.

## Render lewat GitHub Actions

Sekali saja: buka Settings > Secrets and variables > Actions, tambahkan secret `ELEVENLABS_API_KEY` (API key dari elevenlabs.io).

Setelah itu tinggal buka tab Actions, pilih Render promo video, lalu Run workflow. Tidak ada pilihan yang perlu diisi.

Hasilnya ada di dua tempat: bagian Artifacts (`am-finder-promo`, isinya `promo.mp4` dan `contact-sheet.png`) dan GitHub Releases (`promo-<nomor run>`).

Narasi dibuat otomatis oleh `scripts/eleven.py` memakai suara Reza (ElevenLabs, model `eleven_multilingual_v2`) dari teks `say` di `src/script.json`. Durasi tiap klip dibaca lalu timeline video menyesuaikan sendiri.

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

## D-nya Apa (video terpisah)

Folder `d-nya-apa/` berisi video lirik D-nya Apa dengan tiga foto. Ini terpisah dari promo am.finder di atas, tidak memakai Remotion dan punya workflow sendiri.

- Foto ada di `d-nya-apa/photos/1.jpg`, `2.jpg`, `3.jpg`. Foto 1 tampil di layar kamera, foto 2 pasangannya, foto 3 keluar dari printer dan tampil paling besar. Ganti file itu dengan nama yang sama.
- Render lewat tab Actions, pilih Render D-nya Apa, lalu Run workflow (lebar 1080 atau draf 432/720, gaya `cards` atau `stickers`).
- Hasilnya di Artifacts (`d-nya-apa`) dan GitHub Releases (`dnya-apa-<nomor run>`).
- Lokal: `python d-nya-apa/scripts/render.py d-nya-apa/photos/1.jpg d-nya-apa/photos/2.jpg d-nya-apa/photos/3.jpg -o out/D-nya-Apa.mp4`
