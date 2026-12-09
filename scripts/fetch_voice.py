import json
import os
import subprocess
import sys
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "public", "voice")
LABEL = os.environ.get("VOICE_LABEL") or "elevenlabs"


def probe(path):
    result = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", path],
        capture_output=True,
        text=True,
        check=True,
    )
    return round(float(result.stdout.strip()), 3)


def download(url, path):
    last = None
    for attempt in range(1, 4):
        try:
            request = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(request, timeout=60) as response, open(path, "wb") as handle:
                handle.write(response.read())
            if os.path.getsize(path) > 1000:
                return
            last = RuntimeError("audio terlalu kecil")
        except Exception as error:
            last = error
        print(f"percobaan {attempt} gagal: {last}", file=sys.stderr)
    raise last


TRIM = (
    "silenceremove=start_periods=1:start_threshold=-45dB,areverse,"
    "silenceremove=start_periods=1:start_threshold=-45dB,areverse"
)


def splice(line_id, parts, out_path):
    """Gabung beberapa potongan jadi satu mp3.

    Tiap potongan: URL mp3, atau "file:path/relatif/dari/root". Akhiran "#pad=0.12"
    menambah jeda (detik) setelah potongan itu. Hening di ujung tiap potongan dipotong dulu.
    """
    tmp_dir = os.path.join(ROOT, "out", "splice")
    os.makedirs(tmp_dir, exist_ok=True)
    wavs = []
    for index, part in enumerate(parts):
        pad = 0.0
        if "#pad=" in part:
            part, pad_text = part.split("#pad=", 1)
            pad = float(pad_text)
        raw = os.path.join(tmp_dir, f"{line_id}-{index}.mp3")
        if part.startswith("file:"):
            raw = os.path.join(ROOT, part[len("file:"):])
        else:
            download(part, raw)
        wav = os.path.join(tmp_dir, f"{line_id}-{index}.wav")
        chain = TRIM + (f",apad=pad_dur={pad}" if pad else "")
        subprocess.run(
            ["ffmpeg", "-y", "-v", "error", "-i", raw, "-af", chain, "-ar", "44100", "-ac", "1", wav],
            check=True,
        )
        wavs.append(wav)
    listing = os.path.join(tmp_dir, f"{line_id}.txt")
    with open(listing, "w", encoding="utf-8") as handle:
        for wav in wavs:
            handle.write(f"file '{wav}'\n")
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", listing,
         "-ar", "44100", "-ac", "1", "-b:a", "128k", out_path],
        check=True,
    )


def main():
    urls = json.loads(os.environ["VOICE_URLS"])
    with open(os.path.join(ROOT, "src", "script.json"), encoding="utf-8") as handle:
        script = json.load(handle)
    os.makedirs(OUT_DIR, exist_ok=True)
    lines = {}
    for line in script["lines"]:
        if line["id"] not in urls:
            raise SystemExit(f"URL untuk baris '{line['id']}' tidak ada")
        path = os.path.join(OUT_DIR, f"{line['id']}.mp3")
        source = urls[line["id"]]
        if isinstance(source, list):
            splice(line["id"], source, path)
        else:
            download(source, path)
        lines[line["id"]] = {"duration": probe(path)}
        print(f"{line['id']}: {lines[line['id']]['duration']}s")
    manifest = {"generated": True, "voice": LABEL, "lines": lines}
    with open(os.path.join(OUT_DIR, "manifest.json"), "w", encoding="utf-8") as handle:
        json.dump(manifest, handle, indent=2)
        handle.write("\n")


main()
