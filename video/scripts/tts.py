import asyncio
import json
import os
import subprocess
import sys

import edge_tts

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOICE = os.environ.get("VOICE") or "id-ID-ArdiNeural"
RATE = os.environ.get("RATE") or "+8%"
PITCH = os.environ.get("PITCH") or "+0Hz"
OUT_DIR = os.path.join(ROOT, "public", "voice")


def probe(path):
    result = subprocess.run(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            path,
        ],
        capture_output=True,
        text=True,
        check=True,
    )
    return round(float(result.stdout.strip()), 3)


async def synth(text, path):
    last_error = None
    for attempt in range(1, 4):
        try:
            communicate = edge_tts.Communicate(text, VOICE, rate=RATE, pitch=PITCH)
            await communicate.save(path)
            if os.path.getsize(path) > 1000:
                return
            last_error = RuntimeError("audio terlalu kecil")
        except Exception as error:
            last_error = error
        print(f"percobaan {attempt} gagal: {last_error}", file=sys.stderr)
        await asyncio.sleep(2 * attempt)
    raise last_error


async def main():
    with open(os.path.join(ROOT, "src", "script.json"), encoding="utf-8") as handle:
        script = json.load(handle)
    os.makedirs(OUT_DIR, exist_ok=True)
    lines = {}
    for line in script["lines"]:
        text = line.get("say") or "".join(part["t"] for part in line["parts"])
        path = os.path.join(OUT_DIR, f"{line['id']}.mp3")
        await synth(text, path)
        lines[line["id"]] = {"duration": probe(path)}
        print(f"{line['id']}: {lines[line['id']]['duration']}s | {text}")
    manifest = {"generated": True, "voice": VOICE, "lines": lines}
    with open(os.path.join(OUT_DIR, "manifest.json"), "w", encoding="utf-8") as handle:
        json.dump(manifest, handle, indent=2)
        handle.write("\n")


asyncio.run(main())
