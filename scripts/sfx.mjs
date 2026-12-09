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
  // Dua nada lembut naik (G4 lalu C5), serangan halus, tanpa harmonik tinggi. Pengganti "ting" bel lama.
  success: {
    args: [
      "-f", "lavfi", "-i",
      "aevalsrc='(1-exp(-420*t))*exp(-9*t)*(0.55*sin(2*PI*392*t)+0.12*sin(2*PI*784*t))+gte(t,0.11)*(1-exp(-420*(t-0.11)))*exp(-7*(t-0.11))*(0.6*sin(2*PI*523.25*(t-0.11))+0.12*sin(2*PI*1046.5*(t-0.11)))':d=0.8:s=44100",
      "-af", "lowpass=f=2400,volume=0.9",
    ],
  },
  // Akor C mayor hangat dengan serangan pelan, buat penutup. Tidak ada nada tunggal yang tajam.
  finish: {
    args: [
      "-f", "lavfi", "-i",
      "aevalsrc='(1-exp(-60*t))*exp(-2.6*t)*(0.32*sin(2*PI*261.63*t)+0.26*sin(2*PI*329.63*t)+0.22*sin(2*PI*392*t)+0.12*sin(2*PI*523.25*t))':d=1.6:s=44100",
      "-af", "lowpass=f=1800,afade=t=out:st=1.1:d=0.5,volume=1.1",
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
