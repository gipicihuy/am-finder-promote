---
name: d-nya-apa
description: Buat video lirik dangdut D-nya Apa dengan satu sampai tiga foto, pembuka kamera digital, pantun sumur dan bebek, kalender Desember, kamera bergerak dan bingkai foto bergoyang. Gunakan untuk permintaan edit bergaya D-nya Apa, Datang Lagi Lagi, atau Goyang Asik dengan template ini.
---

# D-nya Apa · Gerak v2

Buat video 4:5 dari foto pilihan pengguna. Pertahankan gambar asli di dalam kartu. Gunakan gerakan kamera dan bingkai bawaan. Pada bagian LAGI, dua kartu muncul bergantian. Kamera bergeser, mendekat dan berayun mengikuti ketukan. Setelah foto utama keluar dari printer, ketiga bingkai bergoyang dengan jeda berbeda lalu kembali ke layar kamera.

## Tentukan foto

Ikuti urutan yang diminta pengguna. Jika ia memberikan album, pilih tiga potret yang berbeda. Utamakan satu subjek yang jelas di tengah dan ruang di atas kepala. Untuk satu atau dua foto, skrip mengulang foto dari awal. Jika belum ada foto atau sumber yang ditentukan, minta foto atau lokasi foldernya.

1. Foto pertama muncul di layar kamera depan dan akhir, kartu kiri, serta posisi kiri saat GOYANG. Pilih yang cocok dengan bingkai persegi.
2. Foto kedua menjadi pasangan kartu pertama dan mengisi posisi kanan.
3. Foto ketiga keluar dari printer, mendapatkan label NEW! dan BARU, lalu tampil paling besar di tengah. Gunakan potret utama di sini.

## Buat video

Jalankan dari direktori skill atau gunakan jalur absolut ke `scripts/render.py`. Gunakan jalur absolut untuk input dan output. Simpan lembar cek di folder kerja dan video di folder hasil pengguna. Jangan timpa file yang sudah ada tanpa arahan. Nama hasil bebas.

Python 3.10+ memerlukan NumPy, Pillow dan OpenCV dengan modul DNN. Periksa `python -c "import numpy, PIL, cv2"`, `ffmpeg -version` dan `ffprobe -version`. Jika modul Python belum ada, buat lingkungan virtual di folder kerja lalu gunakan `python -m pip install -r scripts/requirements.txt` di dalamnya. FFmpeg memerlukan encoder libx264 dan AAC. Semua bahan kreatif dan model sudah lokal.

```sh
python scripts/render.py "satu.jpg" "dua.jpg" "tiga.png" --check -o "cek.jpg"
python scripts/render.py "satu.jpg" "dua.jpg" "tiga.png" -o "D-nya-Apa.mp4"
```

Periksa lembar 24 cuplikan. Cek dahi dan mata pada layar kamera, posisi foto ketiga di bawah label BARU, serta perubahan posisi bingkai pada bagian LAGI dan ASIK. Bila foto terpotong, coba `--focus 0.5,0.1 --focus 0.5,0.25 --focus 0.5,0.35` sesuai urutan. Angka mengatur posisi potongan dalam sisa ruang horizontal dan vertikal, dari 0 (kiri atau atas) sampai 1 (kanan atau bawah). Bawaan 0.5,0.22. Gunakan opsi yang sama untuk video.

- Bawaan `--cards` mempertahankan bingkai seperti pada revisi kamera bergerak. Jika diminta, pilih `--stickers` untuk memotong latar selama bagian GOYANG. PNG transparan dapat dipakai untuk mengatur siluet.
- Gunakan `--width 432` atau `--width 720` untuk draf. Master bawaan 1080 × 1350, 60 fps, 1.148 frame, 19,133 detik. Skrip mengecek jumlah frame sebelum memindahkan MP4 dari direktori sementara ke tujuan.
- `--audio "musik.m4a"` mengganti audio dari detik nol. Audio dipangkas atau ditambah hening sesuai durasi. Lirik grafis dan waktu animasi tetap mengikuti versi asli. Untuk mengganti teks ilustrasi atau tempo, siapkan aset dan penyesuaian waktu baru.
- `--replace` mengganti output lama. Gunakan hanya pada berkas kerja sendiri atau hasil yang memang diminta untuk diganti.

Setelah render, periksa `ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,r_frame_rate,duration,channels -of compact "D-nya-Apa.mp4"`. Pastikan ada H.264 dan AAC stereo. Tautkan MP4 kepada pengguna dan sebutkan jika foto diulang, tata letak diubah, atau hasil masih berupa draf.

## Penanda waktu dan sumber

Bingkai 0–25 merupakan layar kamera dan sapuan lingkaran. Bingkai 26–585 memuat pantun bergambar. Bingkai 586–673 menampilkan dua cetakan, 674–743 printer, 744–813 foto utama, 814–1059 tiga bingkai bergerak, lalu 1060–1147 kembali ke kamera. `assets/illustrations.mp4` menyimpan dua rentang ilustrasi secara berurutan. Bingkai 560 di berkas tersebut adalah bingkai 674 pada hasil akhir.

Ilustrasi, bodi kamera dan musik diadaptasi dari video referensi pengguna `kingskadev_video_no_watermark.mp4`. Foto pengganti dimuat saat render. Model PP-HumanSeg dari [OpenCV Zoo](https://github.com/opencv/opencv_zoo/tree/main/models/human_segmentation_pphumanseg) disertakan sebagai `assets/human.onnx` dengan [lisensinya](assets/PP-HumanSeg-LICENSE.txt).

