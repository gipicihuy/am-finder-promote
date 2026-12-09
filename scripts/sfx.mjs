import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "public", "sfx");
mkdirSync(out, { recursive: true });

const sounds = {
  pop: {
    args: ["-f", "lavfi", "-i", "aevalsrc='0.8*sin(2*PI*(420+5200*t)*t)*exp(-34*t)':d=0.14:s=44100"],
  },
  click: {
    args: [
      "-f", "lavfi", "-i", "anoisesrc=d=0.05:c=white:a=0.6:r=44100",
      "-af", "highpass=f=2200,afade=t=out:st=0.005:d=0.045,volume=1.2",
    ],
  },
  tick: {
    args: [
      "-f", "lavfi", "-i", "anoisesrc=d=0.03:c=white:a=0.5:r=44100",
      "-af", "highpass=f=3200,afade=t=out:st=0.003:d=0.027",
    ],
  },
  whoosh: {
    args: [
      "-f", "lavfi", "-i", "anoisesrc=d=0.8:c=pink:a=0.7:r=44100",
      "-af", "highpass=f=300,lowpass=f=5200,afade=t=in:st=0:d=0.35,afade=t=out:st=0.35:d=0.45,volume=2.6",
    ],
  },
  ding: {
    args: [
      "-f", "lavfi", "-i",
      "aevalsrc='0.5*sin(2*PI*1568*t)*exp(-5*t)+0.32*sin(2*PI*2093*t)*exp(-7*t)':d=1.0:s=44100",
    ],
  },
};

for (const [name, { args }] of Object.entries(sounds)) {
  execFileSync(
    "ffmpeg",
    ["-y", "-v", "error", ...args, "-ac", "2", "-ar", "44100", join(out, `${name}.wav`)],
    { stdio: "inherit" },
  );
  console.log(`sfx ${name}`);
}
