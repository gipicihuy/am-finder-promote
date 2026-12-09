import json
import os
import subprocess
import sys
import time
import urllib.error
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "public", "voice")
API_KEY = os.environ.get("ELEVENLABS_API_KEY", "").strip()
# Reza - Chill, Clear & Confident (narator Indonesia)
VOICE_ID = os.environ.get("ELEVEN_VOICE_ID") or "2KPPJrKH5OCdxifqqdZe"
MODEL_ID = os.environ.get("ELEVEN_MODEL_ID") or "eleven_multilingual_v2"
LABEL = "elevenlabs-reza"


def probe(path):
    result = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", path],
        capture_output=True,
        text=True,
        check=True,
    )
    return round(float(result.stdout.strip()), 3)


def synth(text, path):
    body = json.dumps(
        {
            "text": text,
            "model_id": MODEL_ID,
            "voice_settings": {"stability": 0.5, "similarity_boost": 0.8, "style": 0.0, "use_speaker_boost": True},
        }
    ).encode("utf-8")
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE_ID}?output_format=mp3_44100_128"
    last = None
    for attempt in range(1, 4):
        try:
            request = urllib.request.Request(
                url,
                data=body,
                headers={"xi-api-key": API_KEY, "Content-Type": "application/json", "Accept": "audio/mpeg"},
                method="POST",
            )
            with urllib.request.urlopen(request, timeout=120) as response, open(path, "wb") as handle:
                handle.write(response.read())
            if os.path.getsize(path) > 1000:
                return
            last = RuntimeError("audio terlalu kecil")
        except urllib.error.HTTPError as error:
            detail = error.read().decode("utf-8", "replace")[:300]
            last = RuntimeError(f"HTTP {error.code}: {detail}")
            if error.code in (401, 403):
                break
        except Exception as error:
            last = error
        print(f"percobaan {attempt} gagal: {last}", file=sys.stderr)
        time.sleep(2 * attempt)
    raise last


def main():
    if not API_KEY:
        raise SystemExit(
            "ELEVENLABS_API_KEY belum diisi. Buka Settings > Secrets and variables > Actions di repo ini, "
            "tambahkan secret bernama ELEVENLABS_API_KEY (API key dari elevenlabs.io), lalu Run workflow lagi."
        )
    with open(os.path.join(ROOT, "src", "script.json"), encoding="utf-8") as handle:
        script = json.load(handle)
    os.makedirs(OUT_DIR, exist_ok=True)
    lines = {}
    for line in script["lines"]:
        text = line.get("say") or "".join(part["t"] for part in line["parts"])
        path = os.path.join(OUT_DIR, f"{line['id']}.mp3")
        synth(text, path)
        lines[line["id"]] = {"duration": probe(path)}
        print(f"{line['id']}: {lines[line['id']]['duration']}s | {text}")
    manifest = {"generated": True, "voice": LABEL, "lines": lines}
    with open(os.path.join(OUT_DIR, "manifest.json"), "w", encoding="utf-8") as handle:
        json.dump(manifest, handle, indent=2)
        handle.write("\n")


main()
