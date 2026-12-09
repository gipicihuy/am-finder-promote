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
        download(urls[line["id"]], path)
        lines[line["id"]] = {"duration": probe(path)}
        print(f"{line['id']}: {lines[line['id']]['duration']}s")
    manifest = {"generated": True, "voice": LABEL, "lines": lines}
    with open(os.path.join(OUT_DIR, "manifest.json"), "w", encoding="utf-8") as handle:
        json.dump(manifest, handle, indent=2)
        handle.write("\n")


main()
