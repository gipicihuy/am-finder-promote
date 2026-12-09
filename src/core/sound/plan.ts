// Sound plan of a film (classic and light styles): the film says what should be heard and when, from the SAME times its
// picture uses (a label's appearance, an impact, a cut, a card), so the sound follows the picture when the timing changes.
// scripts/sound.mjs reads the plan from the composition and scripts/sfx-engine.mjs turns it into a bed (music + room +
// SFX); render-final.mjs --sound mixes it under the VO with ducking. Use in the film's top component:
//   useSoundPlan({ duration: SECONDS, place: "teras", music: [{ t: 0, mood: "penasaran" }, { t: 17, mood: "kagum" }],
//     cues: [...cameraSounds(RIG, SECONDS), { t: 2.6, kind: "muncul-kecil" }, { t: 11.9, kind: "dentum-keras" }] });

import { getInputProps } from "remotion";
import { sample, type Key } from "../motion/track.ts";

export type CueKind =
  | "whoosh" | "whoosh-fast" | "pop" | "click" | "tick" | "impact-hard" | "impact-soft" | "blade" | "riser" | "thump" | "boom"
  | "ding" | "slide" | "sparkle" | "rain"
  | NamedSound;
/** The sound library: 91 sounds made by code at render time, named by what happens on screen. Families 01–02 PEAK at
 *  the cue time; "menanjak-*" and "simbal-terbalik" START there and end 1 / 2 / 4 s later; all others start there. */
export type NamedSound =
  // 01 Pindah Adegan
  | "sapuan-pendek" | "sapuan-sedang" | "sapuan-panjang" | "sapuan-berat" | "sapuan-ringan" | "sapuan-ganda" | "kibas" | "sapuan-bernada" | "hisap-lalu-potong" | "sapuan-mendarat"
  // 02 Gerak Kamera
  | "lewat-kiri-ke-kanan" | "lewat-kanan-ke-kiri" | "dorong-masuk" | "tarik-keluar" | "mengitari" | "guncang"
  // 03 Muncul & Hilang
  | "muncul-kecil" | "muncul-sedang" | "muncul-besar" | "gelembung" | "tetes" | "muncul-beruntun" | "lenyap"
  // 04 Tulisan & Caption
  | "ketuk-a" | "ketuk-b" | "ketuk-c" | "ketuk-spasi" | "mengetik" | "huruf-berbaris" | "coret-spidol" | "centang" | "cap-kata-kunci"
  // 05 Angka & Data
  | "data-masuk" | "pindai" | "angka-berputar" | "angka-berhenti" | "grafik-naik" | "grafik-turun"
  // 06 Dentum & Tekanan
  | "dentum-lembut" | "dentum-keras" | "gedebuk" | "gelegar" | "denting-logam" | "ketok-kayu" | "pukulan" | "hantaman-besar" | "hentakan"
  // 07 Naik & Tegang
  | "menanjak-1-detik" | "menanjak-2-detik" | "menanjak-4-detik" | "menanjak-bernada" | "menanjak-bergetar" | "simbal-terbalik" | "jatuh-dalam" | "meluncur-turun" | "detak-jantung" | "detik-jam"
  // 08 Tombol & Layar
  | "klik-lembut" | "klik-tajam" | "klik-ganda" | "ketuk-layar" | "tombol-ditekan" | "saklar-nyala" | "saklar-mati" | "sentuh" | "usap" | "pilih" | "jepret"
  // 09 Kabar & Hasil
  | "denting" | "denting-ganda" | "pesan-masuk" | "berhasil" | "gagal" | "peringatan"
  // 10 Layar Rusak
  | "rusak-sekejap" | "tersendat" | "semut" | "pecah-bit" | "menyala" | "padam"
  // 11 Lucu & Kartun
  | "pegas" | "siul-naik" | "siul-turun" | "terpeleset" | "wah-wah-gagal" | "mata-berkedip"
  // 12 Ajaib & Kilau
  | "kilau" | "tangga-ajaib" | "koin" | "lonceng" | "bintang-jatuh";
export type Mood = "penasaran" | "tegang" | "kagum" | "tenang" | "ceria" | "hangat" | "misteri";
export type Place = "ruangan" | "dapur" | "teras" | "luar" | "jalan" | "alam" | "studio";
export type SoundCue = {
  /** film seconds: the moment of the hit (whooshes and slides peak / land here); a riser and rain START here (a riser
   *  swells over `dur` into the hit at t + dur) */
  t: number;
  kind: CueKind;
  /** dB relative to the kind's default level */
  g?: number;
  /** −1 (left) … 1 (right) */
  pan?: number;
  /** seconds, for riser / blade / slide / whoosh / rain (rain: t = where it starts) */
  dur?: number;
  /** pitch (Hz) for pop / click / ding */
  f?: number;
  /** an ElevenLabs sound-effect prompt for a sound made for this film ("helmet hitting a steel anvil"); used when that
   *  effect is in the library (~/.kreatorlab/sfx), the synthesised kind otherwise */
  prompt?: string;
};
export type SoundPlan = {
  duration: number;
  place?: Place;
  /** mood changes in film seconds; null = no music (only room + SFX) */
  music?: { t: number; mood: Mood }[] | null;
  /** dB on the music (default 0) */
  musicLevel?: number;
  cues: SoundCue[];
  seed?: number;
};

let logged = false;
/** Registers the film's sound plan. Renders nothing; only scripts/sound.mjs (inputProps.kreatorlabSound) reads it. */
export const useSoundPlan = (plan: SoundPlan) => {
  let on = false;
  try { on = !!(getInputProps() as { kreatorlabSound?: boolean })?.kreatorlabSound; } catch { /* outside a render */ }
  if (on && !logged) {
    logged = true;
    console.log("KREATORLAB_SOUND " + JSON.stringify(plan));
  }
};

type Puncak = { t: number; s: number; jenis: "geser" | "putar" | "masuk" | "keluar" };
/** The fastest moment of every camera move in a rig, with what kind of move it is. */
const puncakKamera = (rig: Key[], seconds: number, min: number, gap: number): Puncak[] => {
  const dt = 1 / 30;
  const speed: number[] = [], jenis: Puncak["jenis"][] = [];
  let prev = sample(rig, 0);
  for (let t = dt; t <= seconds; t += dt) {
    const v = sample(rig, t);
    const dist = Math.max(1e-3, (v[5] + prev[5]) / 2);
    const move = Math.hypot(v[0] - prev[0], v[1] - prev[1], v[2] - prev[2]) / dist; // target travel, in view widths
    const turn = (Math.abs(v[3] - prev[3]) + Math.abs(v[4] - prev[4])) / 60; // az / el, ≈ per 60°
    const dz = Math.log(v[5] / prev[5]) + Math.log(v[6] / prev[6]);
    const zoom = Math.abs(Math.log(v[5] / prev[5])) + Math.abs(Math.log(v[6] / prev[6]));
    speed.push((move + turn + zoom) / dt);
    jenis.push(zoom >= move && zoom >= turn ? (dz < 0 ? "masuk" : "keluar") : turn >= move ? "putar" : "geser");
    prev = v;
  }
  const out: Puncak[] = [];
  let last = -9;
  for (let i = 1; i < speed.length - 1; i++) {
    const s = speed[i], t = (i + 1) * dt;
    if (s < min || s < speed[i - 1] || s < speed[i + 1] || t - last < gap) continue;
    out.push({ t, s, jenis: jenis[i] });
    last = t;
  }
  return out;
};

/**
 * Whooshes where the camera moves fast, read from the film's own rig (channels tx ty tz az el dist fov, keyed in
 * seconds): the view's angular speed + the change of distance, sampled every 1/30 s; one cue per move, at its fastest
 * moment; "whoosh-fast" for a whip. `min` = speed (≈ degrees of view per second / 60) that counts as a move.
 * Kept as it is for films already made; a NEW film uses `cameraSounds`.
 */
export const cameraWhooshes = (rig: Key[], seconds: number, o: { min?: number; gap?: number; g?: number } = {}): SoundCue[] => {
  const min = o.min ?? 0.55;
  return puncakKamera(rig, seconds, min, o.gap ?? 1.1).map(({ t, s }, n) => (
    { t, kind: s > min * 3 ? "whoosh-fast" : "whoosh", g: (o.g ?? 0) + Math.min(4, Math.log2(s / min) * 2) - 2, pan: (n % 2 ? 0.5 : -0.5) }
  ));
};

// which library sounds fit which camera move; each list is walked in turn, so no sound comes twice in a row
const BUNYI_KAMERA: Record<Puncak["jenis"] | "sabet", NamedSound[]> = {
  sabet: ["sapuan-berat", "sapuan-ganda", "sapuan-panjang", "sapuan-sedang"],
  geser: ["kibas", "sapuan-pendek", "sapuan-ringan", "sapuan-sedang"],
  putar: ["mengitari", "sapuan-ringan", "sapuan-bernada", "kibas"],
  masuk: ["dorong-masuk", "sapuan-mendarat", "sapuan-pendek"],
  keluar: ["tarik-keluar", "sapuan-panjang", "sapuan-ringan"],
};
const pemilih = () => {
  const n: Record<string, number> = {};
  let lalu = "";
  return (jenis: keyof typeof BUNYI_KAMERA): NamedSound => {
    const daftar = BUNYI_KAMERA[jenis];
    let k = daftar[(n[jenis] = (n[jenis] ?? -1) + 1) % daftar.length];
    if (k === lalu) k = daftar[(n[jenis] += 1) % daftar.length];
    lalu = k;
    return k;
  };
};

/**
 * The camera's sounds for a NEW film, from the sound library: found the same way as `cameraWhooshes` (same times),
 * but the sound follows the move — a whip, a slide across, an orbit, a push in, a pull back — and the same sound never
 * comes twice in a row.
 */
export const cameraSounds = (rig: Key[], seconds: number, o: { min?: number; gap?: number; g?: number } = {}): SoundCue[] => {
  const min = o.min ?? 0.55, pilih = pemilih();
  return puncakKamera(rig, seconds, min, o.gap ?? 1.1).map(({ t, s, jenis }, n) => (
    { t, kind: pilih(s > min * 3 ? "sabet" : jenis), g: (o.g ?? 0) + Math.min(4, Math.log2(s / min) * 2) - 2, pan: (n % 2 ? 0.4 : -0.4) }
  ));
};

/**
 * The same for a camera written as beats and takes (LIDI's `alur()` gives `cuts` and `gerak`): a heavy sweep on every
 * cut between sets, a light one on every travel to a new subject, varied.
 */
export const takeSounds = (a: { cuts: number[]; gerak: number[] }, o: { g?: number } = {}): SoundCue[] => {
  const pilih = pemilih();
  return [
    ...a.cuts.map((t) => ({ t, jenis: "sabet" as const })),
    ...a.gerak.map((t) => ({ t: t + 0.3, jenis: "geser" as const })),
  ].sort((x, y) => x.t - y.t).map(({ t, jenis }, n): SoundCue => (
    { t, kind: pilih(jenis), g: (o.g ?? 0) + (jenis === "sabet" ? 0 : -4), pan: (n % 2 ? 0.4 : -0.4) }
  ));
};
