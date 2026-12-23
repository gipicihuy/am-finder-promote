# Lyric Motion

Video lirik tiga foto. Foto, stiker, lampu, dan lirik ditempel di satu "dunia",
lalu satu kamera meluncur pelan dari satu spot ke spot berikutnya.

Render lewat tab Actions, pilih **Render Lyric Motion**, lalu Run workflow.
Hasilnya ada di Artifacts (`lyric-motion`) dan Releases (`lyric-motion-<nomor run>`).

Lokal:

    pip install -r requirements.txt     # plus ffmpeg; Linux/macOS
    python render.py --out out.mp4

| Mau ubah | Di mana |
|---|---|
| Foto | `assets/foto1.jpg` sampai `foto3.jpg` |
| Lagu / lirik | `assets/lirik-sumber.mp4`, lalu `cues` di `config.json` |
| Kecepatan pindah spot | `travel_seconds` di `config.json` (makin besar makin santai) |
| Goyangan kamera saat diam | fungsi `hold` di `render.py` |
| Jalur kamera | `STEPS` dan `ANGLE` di `render.py` |
| Ikon | `icons` di `config.json`, gambarnya di `assets/icons/` |
