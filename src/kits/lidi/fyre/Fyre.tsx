// LIDI — "Fyre Festival" (2017). Kisah nyata, divisualkan sebagai sketsa: tokoh lidi generik, bukan wajah siapa pun.
// Tenda dan makanan sederhana mewakili kondisi yang terdokumentasi; tidak semua pengunjung mengalami hal yang persis sama.
// Struktur mengikuti example/Warung.tsx: naskah → jangkar T → bidikan → siapa melakukan apa → overlay.

import React, { useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { CanvasTexture, SRGBColorSpace, Vector3 } from "three";
import { ease, mix, remap } from "../../../core/motion/easing.ts";
import { CameraRig } from "../../../core/render/Post.tsx";
import { Pasca } from "../pasca.tsx";
import { Stage3D } from "../../../core/film/Stage3D.tsx";
import { projector } from "../../../core/type/project.ts";
import { Bag, POSE, Papan, RAUT, RUPA, Rupa2D, TINTA, Tokoh, bentuk, bulat, campur, cat, hidup, hitung, jalan, pita, telur, urut, urutRaut, type Hitung, type Pose, type Raut, type Rupa, type V3, type P2 } from "../tokoh.tsx";
import { G, Kotak, Langit, Pohon, Rumah, SUASANA, Tabung, azSurya, cel, rng, texButir, texPapan, texPaving, texTulisan, useBahan } from "../dunia.tsx";
import { CahayaRuang } from "../dunia.tsx";
import { Balon, Chip, GarisFokus, HURUF, Judul, KUNING, MERAH, Skin, Teks, alur, useHuruf, voice, win, type Kunci, type Pt } from "../skin.tsx";
import { takeSounds, useSoundPlan } from "../../../core/sound/plan.ts";
import vo from "./timing.json";

// ---- naskah = jam film --------------------------------------------------------------------------------------------------
const SCRIPT = `Bayangkan kamu membeli tiket festival musik di pulau tropis. Pantai pribadi, vila mewah, makanan kelas atas, dan pesta bersama selebriti dunia. Kedengarannya seperti liburan impian, bukan? Pada tahun 2017, seorang pengusaha bernama Billy McFarland bersama rapper Ja Rule mengumumkan sebuah acara bernama Fyre Festival. Promosinya luar biasa. Model terkenal, influencer, dan video sinematik membuat festival ini terlihat seperti surga di Bahama. Tiketnya pun dijual dengan harga fantastis. Tapi ada satu masalah... Di balik semua iklan mewah itu, persiapannya ternyata jauh dari kata siap. Saat para pengunjung mulai tiba, mereka tidak menemukan vila mewah seperti yang dijanjikan. Yang mereka temukan justru tenda darurat, fasilitas yang belum memadai, dan makanan sederhana. Bahkan, foto sandwich keju yang disajikan di sana menjadi viral ke seluruh dunia. Musisi mulai membatalkan penampilan. Pengunjung kebingungan. Festival yang dijanjikan sebagai pengalaman mewah akhirnya dibatalkan. Fyre Festival menjadi salah satu contoh paling terkenal tentang bagaimana promosi yang terlihat sempurna bisa menyembunyikan kenyataan yang berantakan. Dan orang di baliknya? Billy McFarland akhirnya dihukum karena penipuan. Sebuah festival yang menjual mimpi... Justru menjadi mimpi buruk bagi para pengunjungnya.`;
const S = voice(SCRIPT, vo.words, { duration: vo.duration });
const CAPS = S.caps(2, 15);
const at = (f: string) => Math.round(S.at(f) * 30) / 30;
const T = {
  pantai: at("Pantai pribadi"), vila: at("vila mewah"), makan: at("makanan kelas atas"), pesta: at("dan pesta"), impian: at("Kedengarannya"),
  tahun: at("Pada tahun"), billy: at("seorang pengusaha"), rapper: at("bersama rapper"), umum: at("mengumumkan sebuah"), promo: at("Promosinya luar"),
  model: at("Model terkenal"), influ: at("influencer"), video: at("dan video sinematik"), surga: at("surga di Bahama"), tiket: at("Tiketnya pun"),
  harga: at("harga fantastis"), masalah: at("Tapi ada satu"), balik: at("Di balik semua"), siap: at("persiapannya ternyata"), tiba: at("Saat para pengunjung"),
  tidakVila: at("mereka tidak menemukan"), tenda: at("Yang mereka temukan"), fasil: at("fasilitas yang belum"), makanan: at("dan makanan sederhana"),
  bahkan: at("Bahkan,"), sandwich: at("foto sandwich"), viral: at("menjadi viral"), musisi: at("Musisi mulai"), bingung: at("Pengunjung kebingungan"),
  batal: at("Festival yang dijanjikan"), fyre: at("Fyre Festival menjadi"), contoh: at("salah satu contoh"), promosi: at("promosi yang terlihat"),
  sembunyi: at("menyembunyikan kenyataan"), orang: at("Dan orang"), hukum: at("Billy McFarland akhirnya"), dihukum: at("dihukum karena"),
  mimpi: at("Sebuah festival"), buruk: at("Justru menjadi"),
};
export const FYRE_SECONDS = Math.round((S.end + 2) * 10) / 10;

// ---- bidikan --------------------------------------------------------------------------------------------------------------
type Id = string;
const SHOTS: (Kunci & { id: Id })[] = [
  // A · jalan sore: ponsel
  { id: "a1", a: 0, cam: [0, 1.15, 0, -16, 3, 5.0, 34], ke: [0, 1.25, 0, 8, 4, 3.7, 34] },
  // B · pulau (indah)
  { id: "b1", a: T.pantai, potong: true, cam: [0, 2.0, -1, 24, 20, 24, 46], ke: [-1.6, 1.4, 2.5, 8, 8, 9, 36] },
  { id: "b2", a: T.vila, cam: [-4.3, 1.3, -3, -26, 6, 13, 34], ke: [-4.3, 1.4, -3, -14, 5, 10.5, 34] },
  { id: "b3", a: T.makan, cam: [3.6, 1.15, 2.2, 22, 6, 7.5, 32], ke: [3.6, 1.2, 2.2, 10, 5, 6, 32] },
  { id: "b4", a: T.pesta, cam: [0, 2.0, -5, -12, 10, 14, 38], ke: [0, 2.6, -6, 8, 14, 11, 38] },
  { id: "b5", a: T.impian, cam: [-1.5, 1.45, 3.2, 14, 3, 4.2, 30], ke: [-1.5, 1.5, 3.2, 6, 4, 3.4, 30] },
  { id: "b6", a: T.tahun, cam: [0, 2.6, -8, -8, 6, 12, 36], ke: [0, 2.9, -8, 6, 9, 9.6, 36] },
  { id: "b7", a: T.promo, cam: [0, 1.35, 3.4, -18, 4, 6.2, 32], ke: [0, 1.4, 3.4, -8, 3, 5, 32] },
  { id: "b8", a: T.video, cam: [3.8, 1.3, 3.4, 22, 5, 7, 34], ke: [3.6, 1.3, 3.4, 10, 4, 5.8, 34] },
  { id: "b9", a: T.surga, cam: [0, 2, -1, 0, 10, 15, 42], ke: [0, 3, -3, -10, 32, 34, 42] },
  { id: "b10", a: T.tiket, cam: [-4.4, 1.25, 3.4, -14, 5, 7.6, 34], ke: [-4.4, 1.3, 3.4, -4, 4, 6.2, 34] },
  { id: "b11", a: T.masalah, cam: [0, 2.6, -6, 0, 6, 20, 36], ke: [0, 3.2, -9, 0, 4, 11, 36], pindah: 0.9 },
  // C · belakang panggung
  { id: "c1", a: T.balik, potong: true, cam: [0, 1.5, -0.5, -22, 6, 13, 36], ke: [0, 1.5, -0.5, -8, 6, 11, 36] },
  { id: "c2", a: T.siap, cam: [0, 1.3, 0, 16, 5, 9, 34], ke: [0, 1.35, 0, 8, 4, 7.4, 34] },
  // D · kemah kedatangan
  { id: "d1", a: T.tiba, potong: true, cam: [0, 1.3, 0.5, -18, 5, 9.5, 36], ke: [0, 1.35, -0.5, -8, 5, 8, 36] },
  { id: "d2", a: T.tidakVila, cam: [0, 1.4, -3.5, 14, 6, 11, 36], ke: [0, 1.4, -3.5, 4, 5, 8.6, 36] },
  { id: "d3", a: T.tenda, cam: [0, 1.2, -3.5, -20, 6, 12, 40], ke: [0, 1.3, -3.5, -8, 5, 10, 40], kejut: true },
  { id: "d4", a: T.fasil, cam: [5.2, 1.2, -1.2, 18, 5, 8, 34], ke: [5.2, 1.25, -1.2, 8, 4, 6.5, 34] },
  { id: "d5", a: T.makanan, cam: [-3.2, 1.25, 0.8, -18, 4, 5.5, 32], ke: [-3.2, 1.25, 0.8, -8, 4, 4.6, 32] },
  { id: "d6", a: T.sandwich, cam: [-5.4, 1.0, -0.1, 12, 12, 4.4, 30], ke: [-5.4, 1.0, -0.1, 4, 10, 3.8, 30], kejut: true },
  // E · pulau sepi
  { id: "e1", a: T.musisi, potong: true, cam: [0, 1.8, -7, -8, 8, 11, 38], ke: [0, 1.8, -7, 6, 8, 9.6, 38] },
  { id: "e2", a: T.bingung, cam: [0, 1.3, -1, -28, 6, 8.5, 36], ke: [0, 1.3, -1, 16, 6, 7.5, 36] },
  { id: "e3", a: T.batal, cam: [1.3, 1.5, -6.3, -4, 6, 6.5, 32], ke: [1.3, 1.5, -6.3, 4, 5, 5.6, 32], kejut: true },
  { id: "e4", a: T.fyre, cam: [0, 2.2, -4, 0, 12, 14, 44], ke: [0, 2.6, -6, -8, 26, 26, 44], pindah: 1 },
  { id: "e5", a: T.promosi, cam: [0, 2.0, 1.5, 0, 3, 9, 36], ke: [0, 2.0, 1.5, -6, 3, 8, 36], pindah: 0.9 },
  { id: "e6", a: T.sembunyi, cam: [0, 1.4, -1.5, -24, 8, 7.5, 36], ke: [0, 1.4, -1.5, -10, 7, 5.6, 36] },
  // G · ruang sidang
  { id: "g1", a: T.orang, potong: true, cam: [0, 1.3, 0, 0, 3, 7, 34], ke: [0, 1.3, 0, 10, 4, 5.4, 34] },
  { id: "g2", a: T.hukum, cam: [0, 1.15, -0.5, -22, 4, 5.4, 32], ke: [0, 1.2, -1.2, -10, 5, 4.2, 32] },
  // H · pulau kosong, malam
  { id: "h1", a: T.mimpi, potong: true, cam: [0, 1.1, 1, 8, 4, 8, 36], ke: [0, 1.6, -1, -6, 8, 8.5, 36] },
  { id: "h2", a: T.buruk, cam: [0, 2.2, -3, 0, 10, 15, 40], ke: [0, 3.6, -5, -6, 24, 24, 40], pindah: 1.2 },
];
const CAM = alur(SHOTS, FYRE_SECONDS);
export const FYRE_CUTS = CAM.cuts;
const SET: Record<string, string> = { a: "A", b: "B", c: "C", d: "D", e: "B", g: "G", h: "B" };

// ---- bentuk gambar ---------------------------------------------------------------------------------------------------------
const rect = (w: number, h: number): P2[] => [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]];
const R = (w: number, h: number, r = 0.01, g = 0.008) => bentuk(bulat(rect(w, h), r, 2), g);
const HP_BADAN = R(0.17, 0.3, 0.02, 0.01), HP_LAYAR = R(0.14, 0.26, 0.01, 0.004), BULAT_KECIL = bentuk(telur(0.04, 0.04), 0.006);
const PASIR_HP = bentuk(telur(0.07, 0.035), 0.004), DAUN_HP = bentuk(telur(0.05, 0.016), 0.003);
const Ponsel: React.FC = () => (
  <group scale={1.5} position={[0.02, 0.0, 0]}>
    <Rupa2D {...HP_BADAN} warna="#2A2D4A" />
    <Rupa2D {...HP_LAYAR} warna="#8FD8F2" tinta="#2A2D4A" z={0.004} />
    <Rupa2D {...BULAT_KECIL} warna="#FFD84A" tinta="#E9A92A" z={0.008} p={[0.035, 0.07]} />
    <Rupa2D {...PASIR_HP} warna="#F2D9A0" tinta="#C79A55" z={0.008} p={[0, -0.075]} />
    <Bag g={pita([[0, -0.07], [-0.004, -0.015]], 0.012)} m={cat("#8A5A3A")} p={[-0.01, 0, 0.012]} muka />
    <Rupa2D {...DAUN_HP} warna="#3FA35A" tinta="#256B38" z={0.014} p={[-0.045, -0.005]} r={0.35} />
    <Rupa2D {...DAUN_HP} warna="#3FA35A" tinta="#256B38" z={0.014} p={[0.03, -0.005]} r={-0.35} />
  </group>
);
const TIKET = R(0.2, 0.09, 0.012, 0.007);
const Tiket: React.FC = () => (
  <group>
    <Rupa2D {...TIKET} warna="#FFD84A" />
    <Bag g={pita([[-0.06, 0.012], [0.07, 0.012]], 0.01)} m={cat(TINTA)} p={[0, 0, 0.004]} muka />
    <Bag g={pita([[-0.06, -0.016], [0.03, -0.016]], 0.01)} m={cat(TINTA)} p={[0, 0, 0.004]} muka />
  </group>
);
const KOTAK_DUS = R(0.2, 0.15, 0.012, 0.008);
const Dus: React.FC = () => (<group><Rupa2D {...KOTAK_DUS} warna="#C79A55" /><Bag g={pita([[-0.09, 0.02], [0.09, 0.02]], 0.014)} m={cat("#E6D2A8")} p={[0, 0, 0.004]} muka /></group>);
const GITAR_BADAN = bentuk(telur(0.1, 0.12), 0.01);
const Gitar: React.FC = () => (<group><Rupa2D {...GITAR_BADAN} warna="#C7762A" /><Bag g={pita([[0, 0.1], [0, 0.45]], 0.026)} m={cat("#5A3516")} p={[0, 0, 0.004]} muka /></group>);
const KOTAK_TRAY = R(0.52, 0.26, 0.02, 0.012), ROTI = R(0.36, 0.052, 0.018, 0.01), KEJU = R(0.4, 0.016, 0.004, 0.006), ATAS = R(0.36, 0.06, 0.024, 0.01);
const Sandwich: React.FC = () => (
  <group>
    <Rupa2D {...KOTAK_TRAY} warna="#F4F4F0" p={[0, 0.13]} />
    <Rupa2D {...ROTI} warna="#E2B77A" tinta="#7A4E22" z={0.004} p={[0, 0.07]} />
    <Rupa2D {...KEJU} warna="#FFD84A" tinta="#B58A12" z={0.008} p={[0.01, 0.1]} />
    <Rupa2D {...ATAS} warna="#E8C08A" tinta="#7A4E22" z={0.012} p={[0, 0.133]} />
  </group>
);
const TITIK = bentuk(telur(0.03, 0.03), 0.005);
const SILANG = [pita([[-0.5, -0.5], [0.5, 0.5]], 0.12), pita([[-0.5, 0.5], [0.5, -0.5]], 0.12)];
const BENTUK_KEP = bentuk(telur(0.16, 0.12, 2.2), 0.01);

// papan iklan: kanvas gambar pulau ideal
const texIklan = () => {
  const cv = document.createElement("canvas"); cv.width = 512; cv.height = 640;
  const c = cv.getContext("2d")!;
  const g = c.createLinearGradient(0, 0, 0, 640); g.addColorStop(0, "#38A4F0"); g.addColorStop(0.5, "#AEE0FA"); g.addColorStop(1, "#FFE7B8");
  c.fillStyle = g; c.fillRect(0, 0, 512, 640);
  c.fillStyle = "#FFD84A"; c.beginPath(); c.arc(380, 150, 62, 0, 7); c.fill();
  c.fillStyle = "#1FB2D8"; c.fillRect(0, 330, 512, 150);
  c.fillStyle = "#F2D9A0"; c.beginPath(); c.ellipse(240, 400, 240, 70, 0, Math.PI, 0); c.fill(); c.fillRect(0, 400, 512, 240);
  c.strokeStyle = "#7A4E22"; c.lineWidth = 16; c.beginPath(); c.moveTo(150, 400); c.quadraticCurveTo(170, 320, 140, 250); c.stroke();
  c.fillStyle = "#2E9B50"; for (let i = 0; i < 5; i++) { c.save(); c.translate(140, 250); c.rotate(-1.4 + i * 0.7); c.beginPath(); c.ellipse(46, 0, 56, 14, 0, 0, 7); c.fill(); c.restore(); }
  c.fillStyle = "#1B1E3C"; c.font = `800 64px ${HURUF}, sans-serif`; c.textAlign = "center";
  c.lineWidth = 12; c.strokeStyle = "#1B1E3C"; c.fillStyle = "#FFFFFF"; c.strokeText("FYRE", 256, 560); c.fillText("FYRE", 256, 560); c.strokeText("FESTIVAL", 256, 618); c.fillText("FESTIVAL", 256, 618);
  const tx = new CanvasTexture(cv); tx.colorSpace = SRGBColorSpace; return tx;
};
const texLineup = () => {
  const cv = document.createElement("canvas"); cv.width = 400; cv.height = 480;
  const c = cv.getContext("2d")!; c.fillStyle = "#FFF4DA"; c.fillRect(0, 0, 400, 480);
  c.fillStyle = "#1B1E3C"; c.font = `800 70px ${HURUF}, sans-serif`; c.textAlign = "center"; c.fillText("LINE-UP", 200, 90);
  [170, 250, 330, 410].forEach((y, i) => { c.fillRect(60 + i * 8, y - 20, 280 - i * 24, 24); });
  const tx = new CanvasTexture(cv); tx.colorSpace = SRGBColorSpace; return tx;
};

// ---- gerak ------------------------------------------------------------------------------------------------------------------
type Mv = [number, number, V3, V3];
const rute = (t: number, mv: Mv[], awal: V3) => {
  let pos = awal, gerak = false, dist = 0, sisa = 0, arah: 1 | -1 = 1;
  for (const [a, b, p, q] of mv) {
    if (q[0] !== p[0]) arah = q[0] > p[0] ? 1 : -1;
    if (t >= b) pos = q;
    else if (t >= a) { const k = ease.inOut(remap(t, a, b)); pos = [mix(p[0], q[0], k), mix(p[1], q[1], k), mix(p[2], q[2], k)]; gerak = true; dist = Math.hypot(pos[0] - p[0], pos[2] - p[2]); sisa = 1 - ease.inOut(remap(k, 0.8, 1)); break; }
  }
  return { pos, gerak, dist, sisa, arah };
};
const lompat = (t: number, benih: number): Pose => (Math.sin(t * 7 + benih * 2.3) > 0 ? POSE.angkat : POSE.kaget);

// ---- rupa tokoh -------------------------------------------------------------------------------------------------------------
const KAMU: Rupa = { ...RUPA.pemuda, baju: "#3F6FD8" };
const BILLY: Rupa = { kulit: "#F2C79C", baju: "#2B2F55", kaki: 0.68, badan: [0.3, 0.4, 0.5], kepala: [0.29, 0.26], rambut: "belah", warnaRambut: "#3A2A22", jas: true, dasi: "#E5483A" };
const RAPPER: Rupa = { kulit: "#9A6A45", baju: "#E5483A", kaki: 0.66, badan: [0.32, 0.42, 0.5], kepala: [0.3, 0.26], rambut: "botak", topi: "baret", warnaTopi: "#1B1E3C" };
const INFLU1: Rupa = { kulit: "#F2C79C", baju: "#F26FA8", kaki: 0.7, badan: [0.26, 0.36, 0.46], kepala: [0.29, 0.26], rambut: "belah", warnaRambut: "#F2B24A", rok: "#FFD84A" };
const INFLU2: Rupa = { kulit: "#D9A273", baju: "#35C3A8", kaki: 0.7, badan: [0.26, 0.36, 0.46], kepala: [0.29, 0.26], rambut: "hijab", warnaRambut: "#FFF3D6" };
const KRU: Rupa = { ...RUPA.pemuda, baju: "#E5483A", rambut: "cepak" };
const PELAYAN: Rupa = { ...RUPA.ibu, baju: "#FFFFFF", celemek: "#E5483A" };
const TAMU = (baju: string, rambut: Rupa["rambut"], kulit = "#E9B98A", warna = "#2A2B45"): Rupa => ({ kulit, baju, kaki: 0.68, badan: [0.28, 0.4, 0.48], kepala: [0.29, 0.26], rambut, warnaRambut: warna });
const PEKERJA = (baju: string): Rupa => ({ kulit: "#D9A273", baju, kaki: 0.68, badan: [0.3, 0.42, 0.48], kepala: [0.3, 0.26], rambut: "cepak", topi: "baret", warnaTopi: "#FFC933", kantong: true });
const HAKIM: Rupa = { kulit: "#E9B98A", baju: "#1B1E3C", kaki: 0.66, badan: [0.34, 0.46, 0.5], kepala: [0.3, 0.26], rambut: "botak", jas: true };

// ---- set: pulau (indah / sepi) ----------------------------------------------------------------------------------------------
const Palem: React.FC<{ p: V3; s?: number; m: any }> = ({ p, s = 1, m }) => (
  <group position={p} scale={s} rotation={[0, p[0] * 1.3, 0]}>
    <Tabung r={0.12} h={3.6} p={[0, 1.8, 0]} m={m.batang} rot={[0, 0, 0.1]} garis={0.012} />
    {[0, 1, 2, 3, 4, 5].map((i) => <Kotak key={i} u={[1.9, 0.05, 0.42]} p={[Math.cos(i * 1.047) * 0.9 + 0.3, 3.62 - 0.12, Math.sin(i * 1.047) * 0.9]} rot={[0, -i * 1.047, -0.35]} m={m.daun} bayang={false} />)}
  </group>
);
const Villa: React.FC<{ p: V3; m: any; rot?: number }> = ({ p, m, rot = 0 }) => (
  <group position={p} rotation={[0, rot, 0]}>
    <Kotak u={[3.4, 2.2, 2.8]} p={[0, 1.1, 0]} m={m.putih} garis={0.012} />
    <Kotak u={[2.3, 1.4, 0.06]} p={[0, 1.2, 1.42]} m={m.kaca} />
    <Kotak u={[3.9, 0.18, 3.4]} p={[0, 2.3, 0.1]} m={m.atap} garis={0.012} />
    <Kotak u={[3.4, 0.1, 1.3]} p={[0, 0.05, 2.05]} m={m.kayu} garis={0.01} />
    <Kotak u={[2.7, 0.05, 1.2]} p={[0, 0.03, 3.3]} m={m.kolam} />
  </group>
);
const Tenda: React.FC<{ p: V3; m: any; rot?: number; s?: number; miring?: number; gelap?: boolean }> = ({ p, m, rot = 0, s = 1, miring = 0, gelap }) => (
  <group position={p} rotation={[0, rot, miring]} scale={s}>
    <Kotak u={[1.7, 0.04, 2.3]} p={[-0.56, 0.6, 0]} rot={[0, 0, 0.82]} m={gelap ? m.tendaGelap : m.tenda} garis={0.01} />
    <Kotak u={[1.7, 0.04, 2.3]} p={[0.56, 0.6, 0]} rot={[0, 0, -0.82]} m={gelap ? m.tendaGelap : m.tenda} garis={0.01} />
    <Kotak u={[0.9, 0.95, 0.04]} p={[0, 0.5, 1.15]} m={m.gelapDalam} />
  </group>
);
const Pulau: React.FC<{ kam: V3; t: number; sepi: boolean; mood: "siang" | "sore" | "malam"; spanduk: number; jatuh: number; poster?: number }> = ({ kam, t, sepi, mood, spanduk, jatuh }) => {
  const B = useBahan();
  const M = useMemo(() => ({
    pasir: cel("#FFFFFF", texButir([30, 14], "#F0D9A5", 0.12)), laut: cel("#FFFFFF", texButir([40, 6], "#2FA7D6", 0.07)), buih: cel("#FFFFFF"),
    putih: cel("#F6F1E6"), kaca: cel("#7ED0F0", undefined, { kasar: 0.25 }), atap: cel("#C9A27A"), kayu: cel("#FFFFFF", texPapan([2, 1], "#C4884C")), kolam: cel("#35C9E8", undefined, { pancar: "#35C9E8", kuatPancar: 0.5 }),
    panggung: cel("#3A3F66"), truss: cel("#8A90A8"), lampu: cel("#FFF1B8", undefined, { pancar: "#FFE27A", kuatPancar: 3 }), batang: cel("#9A6B3F"), daun: cel("#3FA35A"),
    tenda: cel("#E8E4D6"), tendaGelap: cel("#A9A596"), gelapDalam: cel("#3B3A36"), peti: cel("#FFFFFF", texPapan([1, 1], "#B4763E")), sampah: cel("#C9C7C4"),
    meja: cel("#FFFFFF", texPapan([2, 1], "#EBCF9A")), makan: ["#E9B949", "#D9534A", "#58A873", "#F4EEDD", "#9A6BB8"].map((c) => cel(c)),
    spanduk: (() => { const m = cel("#FFFFFF", texTulisan("FYRE FESTIVAL", { font: HURUF, latar: "#FF6A3D", warna: "#FFF8E8", w: 1024, h: 256, ukuran: 150 })); m.emissive.set("#FFFFFF"); m.emissiveMap = m.map; m.emissiveIntensity = 0.35; return m; })(),
    iklan: cel("#FFFFFF", texIklan()), lineup: cel("#FFFFFF", texLineup()), tiang: cel("#5E6377"),
  }), []);
  const rr = useMemo(() => rng(21), []);
  const sampah = useMemo(() => Array.from({ length: 16 }, () => ({ x: (rr() - 0.5) * 8, z: -2 - rr() * 5, w: 0.2 + rr() * 0.4, h: 0.15 + rr() * 0.35, r: rr() * 3, c: Math.floor(rr() * 3) })), [rr]);
  const sd = SUASANA[mood];
  const bannerY = mix(4.7, 3.2, jatuh), bannerRot = jatuh * 0.5;
  return (
    <>
      <mesh geometry={G.bidang} material={M.pasir} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -18]} scale={[140, 52, 1]} receiveShadow />
      <mesh geometry={G.bidang} material={M.laut} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 42]} scale={[300, 68, 1]} />
      <mesh geometry={G.bidang} material={M.buih} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 8.4]} scale={[300, 0.5, 1]} />
      {/* panggung */}
      <Kotak u={[8, 0.8, 4]} p={[0, 0.4, -9]} m={M.panggung} garis={0.012} />
      <Kotak u={[8.4, 4.4, 0.2]} p={[0, 3, -11.2]} m={M.truss} />
      {[-3.6, 3.6].map((x) => <Kotak key={x} u={[1, 2.4, 1]} p={[x, 2, -9]} m={M.panggung} garis={0.01} />)}
      {[-3, -1, 1, 3].map((x) => <Kotak key={x} u={[0.4, 0.3, 0.4]} p={[x, 5.0, -10.4]} m={M.lampu} bayang={false} />)}
      <group position={[0, bannerY, -10.9]} rotation={[0, 0, bannerRot]} scale={[1, Math.max(0.001, spanduk), 1]}><Kotak u={[6.2, 1.5, 0.1]} p={[0, 0, 0]} m={M.spanduk} garis={0.01} /></group>
      {/* dekor */}
      {sepi ? (
        <>
          {[[-4.3, -3], [4.3, -3.2], [-9, -4], [9.2, -4.5]].map(([x, z], i) => <Tenda key={i} p={[x, 0, z]} m={M} rot={0.3 * (i - 1.5)} s={1.4} gelap={i % 2 === 1} />)}
          {sampah.map((d, i) => <Kotak key={i} u={[d.w, d.h, d.w]} p={[d.x, d.h / 2, d.z]} rot={[0, d.r, 0]} m={d.c === 0 ? M.peti : M.sampah} garis={0.008} />)}
          <Tenda p={[-2.2, 0, -4.4]} m={M} rot={0.7} miring={0.5} s={1.1} gelap />
          <Tenda p={[2.0, 0, -5.4]} m={M} rot={-0.5} miring={-0.4} s={1.2} />
        </>
      ) : (
        <>
          {[[-4.3, -3], [4.3, -3.2], [-9, -4], [9.2, -4.5]].map(([x, z], i) => <Villa key={i} p={[x, 0, z]} m={M} rot={i === 0 ? 0.12 : i === 1 ? -0.12 : 0} />)}
          {/* meja prasmanan */}
          <Kotak u={[2.4, 0.1, 0.9]} p={[3.6, 0.9, 2.2]} m={M.meja} garis={0.01} />
          <Kotak u={[2.2, 0.85, 0.7]} p={[3.6, 0.42, 2.2]} m={M.putih} garis={0.01} />
          {[-0.8, -0.4, 0, 0.4, 0.8].map((x, i) => <Kotak key={i} u={[0.26, 0.14 + (i % 2) * 0.1, 0.26]} p={[3.6 + x, 1.02 + (i % 2) * 0.05, 2.2]} m={M.makan[i]} garis={0.008} />)}
          {/* lounger & payung */}
          {[-1.4, 0.2, 1.6].map((x, i) => <Kotak key={i} u={[0.6, 0.12, 1.5]} p={[x - 1, 0.3, 5.4]} m={M.kayu} garis={0.008} />)}
          {/* loket tiket */}
          <Kotak u={[1.6, 2.2, 1.2]} p={[-3.8, 1.1, 2.4]} m={M.putih} garis={0.012} />
          <Kotak u={[1.9, 0.1, 0.7]} p={[-3.8, 1.0, 3.1]} m={M.meja} garis={0.01} />
          <Kotak u={[1.9, 0.14, 1.5]} p={[-3.8, 2.3, 2.5]} m={M.spanduk} />
        </>
      )}
      {[[-7, 3], [-12, 1], [9, 5], [11, 0.5], [-6.8, -1], [6.8, -1.5], [14, 4], [-15, 3.5]].map(([x, z], i) => <Palem key={i} p={[x, 0, z]} s={1 + (i % 3) * 0.15} m={M} />)}
      <Langit s={sd} kam={kam} t={t} bintang={mood === "malam"} awan={mood !== "malam"} />
    </>
  );
};

// ---- set: belakang panggung -------------------------------------------------------------------------------------------------
const Belakang: React.FC<{ kam: V3; t: number }> = ({ kam, t }) => {
  const M = useMemo(() => ({
    tanah: cel("#FFFFFF", texPaving([14, 14], "#BDB5A3", "#6A624F")), tembok: cel("#FFFFFF", texPapan([3, 2], "#C9A56E", "#6B4A22")), tiang: cel("#8A90A8"), peti: cel("#FFFFFF", texPapan([1, 1], "#B4763E")),
    kontainer: cel("#4A7FB5"), kabel: cel("#1B1E3C"), palet: cel("#FFFFFF", texPapan([1, 1], "#D9B27A")), lampu: cel("#FFF1B8", undefined, { pancar: "#FFE27A", kuatPancar: 2 }),
  }), []);
  return (
    <>
      <mesh geometry={G.bidang} material={M.tanah} rotation={[-Math.PI / 2, 0, 0]} scale={[60, 60, 1]} receiveShadow />
      <Kotak u={[10, 5, 0.25]} p={[0, 2.5, -3.2]} m={M.tembok} garis={0.012} />
      {[-4.6, -1.5, 1.5, 4.6].map((x) => <Tabung key={x} r={0.06} h={5} p={[x, 2.5, -2.9]} m={M.tiang} garis={0.008} />)}
      {[1.2, 2.8].map((y) => <Kotak key={y} u={[10, 0.07, 0.07]} p={[0, y, -2.9]} m={M.tiang} />)}
      <Kotak u={[3.4, 2.5, 6]} p={[-6.2, 1.25, -1.5]} m={M.kontainer} garis={0.012} />
      {[[-1.8, 0.4, -2.4], [-1.2, 0.4, -2.4], [-1.5, 1.1, -2.4], [2.6, 0.4, -2.2], [3.2, 0.4, -2.1], [4.6, 0.4, -1.6]].map(([x, y, z], i) => <Kotak key={i} u={[0.7, 0.7, 0.7]} p={[x, y, z]} rot={[0, 0.2 * i, 0]} m={M.peti} garis={0.01} />)}
      {[[1.0, -1.7], [-3.4, 0.6]].map(([x, z], i) => <Kotak key={i} u={[1.2, 0.14, 1.2]} p={[x, 0.07, z]} m={M.palet} garis={0.008} />)}
      {[[-2, -1.2, 3, 0.5], [0.4, -0.2, 4.5, -0.2]].map(([x, z, l, r], i) => <Kotak key={i} u={[l, 0.05, 0.05]} p={[x, 0.03, z]} rot={[0, r, 0]} m={M.kabel} />)}
      <Tabung r={0.03} h={3} p={[3.2, 1.5, -1.0]} m={M.tiang} />
      <mesh geometry={G.bola} material={M.lampu} position={[3.2, 3.1, -1.0]} scale={0.12} />
      <pointLight color="#FFC983" intensity={5} distance={7} decay={1.6} position={[3.2, 3.0, -0.6]} />
      <Langit s={SUASANA.sore} kam={kam} t={t} />
    </>
  );
};

// ---- set: kemah kedatangan --------------------------------------------------------------------------------------------------
const Kemah: React.FC<{ kam: V3; t: number }> = ({ kam, t }) => {
  const B = useBahan();
  const M = useMemo(() => ({
    tanah: cel("#FFFFFF", texPaving([16, 16], "#C9C2B0", "#7A725E")), pagar: cel("#FFFFFF", texPapan([3, 1], "#9A7A52")), putih: cel("#F6F1E6"), kaca: cel("#7ED0F0"), atap: cel("#C9A27A"), kayu: cel("#FFFFFF", texPapan([2, 1], "#C4884C")),
    kolam: cel("#35C9E8"), tenda: cel("#E8E4D6"), tendaGelap: cel("#A9A596"), gelapDalam: cel("#3B3A36"), kabin: cel("#7C9BB0"), meja: cel("#FFFFFF", texPapan([2, 1], "#EBCF9A")), iklan: cel("#FFFFFF", texIklan()), tiang: cel("#5E6377"),
  }), []);
  const asap = Math.sin(Math.PI * remap(t, T.tidakVila + 0.1, T.tidakVila + 0.9));
  const kVilaTinggi = 1 - ease.in(remap(t, T.tidakVila + 0.15, T.tidakVila + 0.7));
  const kTenda = ease.out(remap(t, T.tenda, T.tenda + 0.45));
  return (
    <>
      <mesh geometry={G.bidang} material={M.tanah} rotation={[-Math.PI / 2, 0, 0]} scale={[60, 60, 1]} receiveShadow />
      <Kotak u={[26, 0.9, 0.08]} p={[0, 0.45, 3.2]} m={M.pagar} garis={0.01} />
      {/* papan iklan yang dijanjikan */}
      <group position={[2.6, 0, 2.2]} rotation={[0, -0.25, 0]}>
        <Kotak u={[0.1, 1.2, 0.1]} p={[-0.9, 0.6, -0.1]} m={M.tiang} /><Kotak u={[0.1, 1.2, 0.1]} p={[0.9, 0.6, -0.1]} m={M.tiang} />
        <Kotak u={[2.2, 2.75, 0.1]} p={[0, 2.2, 0]} m={M.iklan} garis={0.012} />
      </group>
      {/* vila yang dijanjikan → mengempis */}
      <group position={[0, 0, -4.2]} scale={[1, Math.max(0.02, kVilaTinggi), 1]}>
        <Kotak u={[3.4, 2.2, 2.8]} p={[0, 1.1, 0]} m={M.putih} garis={0.012} /><Kotak u={[2.3, 1.4, 0.06]} p={[0, 1.2, 1.42]} m={M.kaca} />
        <Kotak u={[3.9, 0.18, 3.4]} p={[0, 2.3, 0.1]} m={M.atap} garis={0.012} /><Kotak u={[3.4, 0.1, 1.3]} p={[0, 0.05, 2.05]} m={M.kayu} />
      </group>
      {asap > 0.01 ? <Papan pos={[0, 1.3, -3.4]} kam={kam} skala={asap * 4}><Rupa2D {...BENTUK_KEP} warna="#F4F1EA" tinta="#BDB8A8" /></Papan> : null}
      {/* tenda darurat (muncul menggantikan vila) */}
      {kTenda > 0.01 ? (
        <group scale={kTenda}>
          {[[-1.8, -4.4, 0.2], [0.3, -4.2, -0.1], [2.5, -4.6, 0.25], [-0.9, -7.2, 0.05], [1.6, -7.4, -0.2], [-3.2, -6.8, 0.3]].map(([x, z, r], i) => (
            <Tenda key={i} p={[x * 1.15, 0, z]} m={M} rot={r} gelap={i % 3 === 1} miring={i === 4 ? 0.12 : 0} />
          ))}
        </group>
      ) : null}
      {/* kabin & meja makanan */}
      <Kotak u={[1.4, 2.2, 1.4]} p={[6.6, 1.1, -2.2]} m={M.kabin} garis={0.012} />
      <Kotak u={[2.0, 0.1, 0.9]} p={[-5.4, 0.85, -0.1]} m={M.meja} garis={0.01} />
      {[-0.8, 0.8].map((x) => <Kotak key={x} u={[0.08, 0.84, 0.08]} p={[-5.4 + x, 0.42, -0.1]} m={M.tiang} />)}
      {[[-8, -10, 0], [9, -12, 1], [-14, -13, 2], [15, -14, 3]].map(([x, z, c], i) => <Rumah key={i} p={[x, 0, z]} B={B} warna={c} u={[5, 3.4, 5]} />)}
      <Pohon p={[-9, 0, -5]} B={B} s={1.2} /><Pohon p={[11, 0, -6]} B={B} s={1.1} />
      <Langit s={SUASANA.sore} kam={kam} t={t} />
    </>
  );
};

// ---- set: jalan (pembuka) ---------------------------------------------------------------------------------------------------
const Jalan: React.FC<{ kam: V3; t: number }> = ({ kam, t }) => {
  const B = useBahan();
  const M = useMemo(() => ({ paving: cel("#FFFFFF", texPaving([13, 13])) }), []);
  return (
    <>
      <mesh geometry={G.bidang} material={M.paving} rotation={[-Math.PI / 2, 0, 0]} scale={[52, 52, 1]} receiveShadow />
      {[[-5, -6, 0], [4.8, -7, 1], [-11, -9, 2], [11, -10, 3]].map(([x, z, c], i) => <Rumah key={i} p={[x, 0, z]} B={B} warna={c} u={[5, 3.2, 5]} />)}
      {[[-3, -3.4, 1.2], [3.2, -3.8, 1.1], [-8, -4, 1.3]].map(([x, z, s], i) => <Pohon key={i} p={[x, 0, z]} B={B} s={s} garis={i < 2 ? 0.02 : 0} />)}
      <Langit s={SUASANA.sore} kam={kam} t={t} />
    </>
  );
};

// ---- set: ruang sidang ------------------------------------------------------------------------------------------------------
const Sidang: React.FC = () => {
  const M = useMemo(() => ({ lantai: cel("#FFFFFF", texPapan([6, 6], "#7A5230", "#3E2A14")), dinding: cel("#FFFFFF", texPapan([4, 2], "#8C6A44", "#4A3118")), meja: cel("#FFFFFF", texPapan([2, 1], "#B4763E", "#5A3516")), tembok: cel("#5A4332") }), []);
  return (
    <>
      <mesh geometry={G.bidang} material={M.lantai} rotation={[-Math.PI / 2, 0, 0]} scale={[30, 30, 1]} receiveShadow />
      <Kotak u={[16, 7, 0.3]} p={[0, 3.5, -5.4]} m={M.dinding} garis={0.012} />
      <Kotak u={[3.4, 0.5, 1.2]} p={[0, 0.25, -3.6]} m={M.meja} garis={0.012} />
      <Kotak u={[4.0, 1.3, 1.1]} p={[0, 0.65, -4.1]} m={M.meja} garis={0.012} />
      <Kotak u={[2.4, 0.1, 0.5]} p={[-3.8, 0.9, -1.2]} m={M.meja} garis={0.01} />
      <CahayaRuang lampu={[[0, 3.6, -2.2], [-2.4, 3.2, 0.6]]} kuat={9} latar="#2A1C14" />
    </>
  );
};

// watermark: @arsiphora + ikon TikTok dan YouTube, transparan, di pojok kanan atas
const Watermark: React.FC<{ lay: { w: number; h: number } }> = ({ lay }) => {
  const u = lay.w / 1080, ik = 46 * u;
  const bayang = "drop-shadow(0 2px 3px rgba(27,30,60,0.55))";
  return (
    <div style={{ position: "absolute", top: 70 * u, right: 44 * u, display: "flex", alignItems: "center", gap: 14 * u, opacity: 0.5, fontFamily: HURUF, fontWeight: 700, color: "#FFFFFF", filter: bayang }}>
      <svg width={ik} height={ik} viewBox="0 0 24 24" fill="#FFFFFF"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" /></svg>
      <svg width={ik * 1.4} height={ik} viewBox="0 0 24 24" fill="#FFFFFF"><path fillRule="evenodd" d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2C0 8.1 0 12 0 12s0 3.9.5 5.8a3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1c.5-1.9.5-5.8.5-5.8s0-3.9-.5-5.8zM9.6 15.6V8.4l6.2 3.6z" /></svg>
      <span style={{ fontSize: 40 * u, letterSpacing: 0.5 }}>@arsiphora</span>
    </div>
  );
};

// ---- film -------------------------------------------------------------------------------------------------------------------
const KEY_CAPS = ["tiket", "vila", "mewah", "fyre", "festival", "sandwich", "viral", "dibatalkan", "penipuan", "mimpi", "buruk", "tenda", "sinematik", "dihukum"];
export const Fyre: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const ready = useHuruf();
  useSoundPlan({
    duration: FYRE_SECONDS, place: "luar",
    music: [{ t: 0, mood: "penasaran" }, { t: T.pantai, mood: "ceria" }, { t: T.masalah, mood: "misteri" }, { t: T.balik, mood: "tegang" }, { t: T.musisi, mood: "tegang" }, { t: T.fyre, mood: "tenang" }, { t: T.orang, mood: "misteri" }, { t: T.mimpi, mood: "tenang" }],
    cues: [...takeSounds(CAM), { t: T.pantai + 0.2, kind: "kilau" }, { t: T.tahun + 0.1, kind: "muncul-kecil" }, { t: T.umum + 0.5, kind: "muncul-sedang" }, { t: T.model + 0.1, kind: "jepret" }, { t: T.influ + 0.1, kind: "jepret" }, { t: T.tiket + 0.5, kind: "koin" }, { t: T.harga + 0.1, kind: "grafik-naik" }, { t: T.masalah, kind: "detak-jantung", g: -6 },
      { t: T.siap + 0.9, kind: "peringatan", g: -6 }, { t: T.tidakVila + 0.2, kind: "wah-wah-gagal", g: -6 }, { t: T.tenda, kind: "dentum-keras" }, { t: T.sandwich, kind: "dentum-lembut" }, { t: T.viral + 0.1, kind: "pesan-masuk" }, { t: T.batal + 0.25, kind: "hantaman-besar" },
      { t: T.sembunyi + 0.6, kind: "gedebuk" }, { t: T.dihukum, kind: "ketok-kayu" }, { t: T.buruk + 0.5, kind: "dentum-keras", g: -3 }],
  });
  const shot = CAM.at(t), sid = SHOTS[CAM.index(t)].id, set = SET[sid[0]], kam = shot.pos;
  const mood: "siang" | "sore" | "malam" = sid[0] === "h" ? "malam" : sid[0] === "e" || t >= T.masalah - 0.05 ? "sore" : "siang";
  const surya = azSurya(SUASANA[set === "B" ? mood : set === "G" ? "malam" : "sore"]);
  const H: Record<string, Hitung> = {};
  const figs: React.ReactNode[] = [];
  const orang = (nama: string, rupa: Rupa, pos: V3, pose: Pose, raut: Raut, o: { arah?: 1 | -1; benih?: number; bicara?: number; pegang?: { dpn?: React.ReactNode; blk?: React.ReactNode }; rona?: string } = {}) => {
    const benih = o.benih ?? figs.length + 1;
    const h = hitung({ rupa, pos, kam, arah: o.arah ?? 1, pose: hidup(pose, t, benih) });
    H[nama] = h;
    figs.push(<Tokoh key={nama} h={h} raut={raut} t={t} benih={benih} surya={surya} bicara={o.bicara} pegang={o.pegang} rona={o.rona} />);
    return h;
  };
  const jalanOrang = (nama: string, rupa: Rupa, mv: Mv[], awal: V3, diam: Pose, raut: Raut, o: { benih?: number; pegang?: { dpn?: React.ReactNode; blk?: React.ReactNode }; rona?: string; arahDiam?: 1 | -1 } = {}) => {
    const r = rute(t, mv, awal);
    const pose = r.gerak ? campur(jalan(r.dist, r.sisa), diam, 1 - r.sisa) : diam;
    return orang(nama, rupa, r.pos, pose, raut, { ...o, arah: r.gerak || mv.length ? r.arah : o.arahDiam });
  };

  // ============ A · jalan sore: kamu melihat iklan di ponsel
  if (set === "A") {
    orang("kamu", KAMU, [0, 0, 0], urut(t, [[0, POSE.diri], [0.3, POSE.angkatGelas, 0.4], [2.6, POSE.kaget, 0.3]]), urutRaut(t, [[0, RAUT.netral], [0.5, RAUT.ramah], [T.makan - 1.2, RAUT.kaget]]), { pegang: { dpn: <Ponsel /> } });
    return (
      <Stage3D background="#A9CDEE" overlay={(_k, lay) => (
        <Skin><Watermark lay={lay} />
          <Judul baris={["FESTIVAL IMPIAN", "*MIMPI BURUK*"]} t={t} a={0.12} b={T.pantai - 0.2} lay={lay} />
          <Teks caps={CAPS} t={t} lay={lay} kunci={KEY_CAPS} />
        </Skin>
      )}>
        {ready ? (<><Jalan kam={kam} t={t} />{figs}<CameraRig shot={shot} near={0.3} far={900} /><Pasca shot={shot} frame={frame} /></>) : null}
      </Stage3D>
    );
  }
  // ============ B / E / H · pulau
  if (set === "B") {
    const sepi = sid[0] !== "b";
    const spanduk = sepi ? 1 : ease.out(remap(t, T.umum, T.umum + 0.6));
    const jatuh = sepi ? (sid[0] === "h" ? 1 : ease.in(remap(t, T.batal + 0.3, T.batal + 1.0))) : 0;
    const ponselPro = <Ponsel />;
    if (sid[0] === "b") {
      // kamu di pantai
      if (t < T.vila + 0.6 || (t >= T.impian && t < T.tahun)) orang("kamu", KAMU, t < T.vila + 0.6 ? [-2, 0, 3.2] : [-1.5, 0, 3.2], t < T.vila + 0.6 ? urut(t, [[0, POSE.angkat], [T.pantai + 1.4, POSE.lambai, 0.3]]) : urut(t, [[T.impian, POSE.pikir], [T.impian + 1.6, POSE.tunjuk, 0.3]]), t < T.vila + 0.6 ? urutRaut(t, [[0, RAUT.kaget], [T.pantai + 0.8, RAUT.senang]]) : urutRaut(t, [[T.impian, RAUT.yakin], [T.impian + 1.2, RAUT.senang]]), { benih: 3 });
      // tamu di dek vila
      if (t >= T.vila && t < T.makan + 0.4) orang("tamu", RUPA.anak, [-4.3, 0, -0.6], urut(t, [[T.vila, POSE.diri], [T.vila + 0.5, POSE.dadah, 0.3]]), urutRaut(t, [[T.vila, RAUT.ramah], [T.vila + 0.5, RAUT.senang]]), { benih: 4 });
      // pelayan prasmanan
      if (t >= T.makan - 0.3 && t < T.pesta + 0.3) orang("pelayan", PELAYAN, [3.6, 0, 1.5], urut(t, [[T.makan, POSE.sodor, 0.4], [T.makan + 1.2, POSE.tunjukkan, 0.3]]), urutRaut(t, [[T.makan, RAUT.ramah], [T.makan + 1, RAUT.senang]]), { benih: 5 });
      // pesta
      if (t >= T.pesta - 0.3 && t < T.impian + 0.3) {
        [-1.7, -0.6, 0.5, 1.6, 2.5].forEach((x, i) => orang(`p${i}`, [RUPA.anak, KAMU, INFLU1, TAMU("#F2B24A", "cepak"), INFLU2][i], [x, 0, -3 + (i % 2) * 0.9], lompat(t, i), RAUT.senang, { benih: 10 + i }));
        orang("s1", RAPPER, [-1.4, 0.8, -9], lompat(t, 7), RAUT.senang, { benih: 20 });
        orang("s2", INFLU1, [1.2, 0.8, -9], lompat(t, 9), RAUT.senang, { benih: 21 });
      }
      // pengumuman
      if (t >= T.tahun - 0.3 && t < T.promo + 0.3) {
        orang("billy", BILLY, [-0.95, 0.8, -8], urut(t, [[T.tahun, POSE.diri], [T.billy, POSE.tunjuk, 0.3], [T.umum, POSE.angkat, 0.3]]), urutRaut(t, [[T.tahun, RAUT.yakin], [T.umum, RAUT.senang]]), { benih: 30 });
        orang("rapper", RAPPER, [0.95, 0.8, -8], urut(t, [[T.tahun, POSE.pinggang], [T.rapper, POSE.tunjuk, 0.3], [T.umum, POSE.angkat, 0.3]]), urutRaut(t, [[T.tahun, RAUT.ramah], [T.umum, RAUT.senang]]), { benih: 31 });
      }
      // promosi: influencer, kru
      if (t >= T.promo - 0.3 && t < T.surga + 0.4) {
        const mi = ease.in(remap(t, T.video, T.video + 0.01));
        orang("inf1", INFLU1, [-0.5 + mi * 1.9, 0, 3.4 + mi * 0.5], urut(t, [[T.promo, POSE.pinggang], [T.model, POSE.angkat, 0.25], [T.influ, POSE.lambai, 0.25]]), urutRaut(t, [[T.promo, RAUT.senang], [T.model, RAUT.yakin]]), { benih: 40 });
        orang("inf2", INFLU2, [0.5 + mi * 1.0, 0, 3.4 + mi * 0.5], urut(t, [[T.promo, POSE.dadah], [T.influ, POSE.angkat, 0.25]]), urutRaut(t, [[T.promo, RAUT.ramah], [T.influ, RAUT.senang]]), { benih: 41, pegang: { dpn: ponselPro } });
      }
      if (t >= T.video - 0.2 && t < T.surga + 0.4) {
        orang("kru", KRU, [3.1, 0, 3.0], urut(t, [[T.video, POSE.tunjuk], [T.video + 1.4, POSE.sodor, 0.3]]), urutRaut(t, [[T.video, RAUT.yakin]]), { benih: 42 });
      }
      // tiket
      if (t >= T.tiket - 0.3 && t < T.masalah + 0.6) {
        orang("penjual", PELAYAN, [-3.8, 1.0, 2.9], urut(t, [[T.tiket, POSE.sodor], [T.tiket + 1.0, POSE.angkat, 0.3]]), RAUT.senang, { benih: 50 });
        [-5.0, -5.9, -6.8].forEach((x, i) => orang(`bel${i}`, [KAMU, INFLU2, TAMU("#58A873", "cepak")][i], [x, 0, 3.7], urut(t, [[T.tiket + i * 0.2, POSE.angkat, 0.25]]), RAUT.senang, { benih: 51 + i, arah: 1 }));
      }
    }
    if (sid[0] === "e") {
      if (t < T.bingung + 0.2) {
        [[-1.0, 0], [0, 1], [1.0, 2]].forEach(([x, i]) => {
          const kel = urut(t, [[T.musisi + 0.2 + i * 0.25, POSE.diri], [T.musisi + 0.4 + i * 0.25, POSE.diri]]);
          const mv: Mv[] = [[T.musisi + 0.4 + i * 0.3, T.musisi + 2.0 + i * 0.3, [x, 0.8, -8.4], [x * 5.5, 0, -4.6]]];
          jalanOrang(`mus${i}`, [RAPPER, INFLU1, KRU][i], mv, [x, 0.8, -8.4], kel, RAUT.datar, { benih: 60 + i, pegang: i === 0 ? { dpn: <Gitar /> } : i === 2 ? { dpn: <Dus /> } : undefined });
        });
      }
      if (t >= T.musisi + 1.9 && t < T.batal + 1.2) {
        const awal = t >= T.bingung - 0.3;
        [-1.2, -0.4, 0.5, 1.3].forEach((x, i) => {
          const bing = urut(t, [[T.bingung, POSE.diri], [T.bingung + 0.3 + i * 0.2, i % 2 ? POSE.pikir : POSE.kaget, 0.3], [T.batal + 0.2, i % 2 ? POSE.lemas : POSE.lipat, 0.4]]);
          const ras = urutRaut(t, [[0, RAUT.netral], [T.bingung + 0.2 + i * 0.2, [RAUT.cemas, RAUT.kaget, RAUT.datar, RAUT.kesal][i]], [T.batal + 0.3, [RAUT.sedih, RAUT.kesal, RAUT.perih, RAUT.datar][i]]]);
          if (awal || true) orang(`pg${i}`, [TAMU("#F26FA8", "belah", "#F2C79C", "#3A2A22"), TAMU("#3F6FD8", "cepak"), TAMU("#35C9A8", "hijab", "#D9A273", "#FFF3D6"), TAMU("#F2B24A", "belah", "#9A6A45")][i], t < T.bingung ? [x * 3.5, 0, -4.6] : [x, 0, -1 + (i % 2) * 0.6], t < T.bingung ? POSE.lemas : bing, ras, { benih: 70 + i });
        });
      }
    }
    return (
      <Stage3D
        background={mood === "malam" ? "#0B1030" : mood === "sore" ? "#C9A9E6" : "#8CC6F7"}
        overlay={(_k, lay) => {
          const proj = projector(shot, lay.w, lay.h);
          const P = (w: V3): Pt => proj(new Vector3(w[0], w[1], w[2]));
          const hd = (n: string, dy = 150): Pt => { const p = H[n] ? P(H[n].kepalaDunia) : [lay.w / 2, lay.h * 0.35] as Pt; return [Math.max(340, Math.min(lay.w - 340, p[0])), p[1] - dy]; };
          const top: Pt = [lay.w / 2, lay.h * 0.27];
          const kejutBatal = sid === "e3" ? win(t, T.batal - 0.05, T.batal + 0.7, 0.12) : 0;
          return (
            <Skin><Watermark lay={lay} />
              <GarisFokus o={kejutBatal} t={t} lay={lay} pusat={[lay.w / 2, lay.h * 0.42]} />
              {sid === "b5" ? <Balon teks="Liburan impian!" ke={P(H.kamu?.kepalaDunia ?? [0, 1.7, 3])} di={[lay.w / 2 + 70, lay.h * 0.3]} t={t} a={T.impian + 0.9} b={T.tahun - 0.1} /> : null}
              <Chip teks="2017" di={top} t={t} a={T.tahun + 0.1} b={T.billy - 0.1} />
              <Chip teks="BILLY McFARLAND" di={hd("billy", 170)} t={t} a={T.billy + 0.3} b={T.rapper - 0.05} />
              <Chip teks="JA RULE" di={hd("rapper", 170)} t={t} a={T.rapper + 0.3} b={T.umum - 0.15} />
              <Chip teks="FYRE FESTIVAL" di={top} t={t} a={T.umum + 0.5} b={T.promo - 0.1} warna={KUNING} putar={-3} />
              <Chip teks="MODEL TERKENAL" di={hd("inf1", 200)} t={t} a={T.model + 0.05} b={T.influ - 0.05} />
              <Chip teks="INFLUENCER" di={hd("inf2", 200)} t={t} a={T.influ + 0.05} b={T.video - 0.1} />
              <Chip teks="VIDEO SINEMATIK" di={top} t={t} a={T.video + 0.9} b={T.surga - 0.05} />
              <Chip teks="SURGA DI BAHAMA" di={top} t={t} a={T.surga + 0.3} b={T.tiket - 0.1} />
              <Chip teks="TIKET TERJUAL!" di={top} t={t} a={T.tiket + 0.4} b={T.harga - 0.1} />
              <Chip teks="HARGA FANTASTIS" di={top} t={t} a={T.harga + 0.05} b={T.masalah + 0.6} putar={-3} />
              {sid[0] === "e" ? <Chip teks="BATAL" di={[lay.w * 0.3, lay.h * 0.26]} t={t} a={T.musisi + 0.6} b={T.bingung - 0.2} warna={MERAH} /> : null}
              {sid === "e2" ? ["?", "!?", "...", "?!"].map((q, i) => { const p = hd(`pg${i}`, 210); return <Chip key={i} teks={q} di={[p[0], p[1]]} t={t} a={T.bingung + 0.3 + i * 0.25} b={T.batal - 0.1} warna={i % 2 ? "#FFB38A" : KUNING} putar={i % 2 ? -6 : 6} />; }) : null}
              <Chip teks="DIBATALKAN" di={[lay.w / 2, lay.h * 0.3]} t={t} a={T.batal + 0.25} b={T.fyre - 0.1} warna={MERAH} putar={-5} />
              {sid[0] === "h" ? (
                <div style={{ position: "absolute", left: 40, right: 40, top: lay.h * 0.18, textAlign: "center", opacity: win(t, T.buruk + 0.5, FYRE_SECONDS + 1, 0.4), transform: `scale(${0.85 + 0.15 * ease.out(remap(t, T.buruk + 0.5, T.buruk + 1.0))})`, fontFamily: HURUF, fontWeight: 800, color: "#FFFFFF" }}>
                  <div style={{ fontSize: lay.w * 0.17, lineHeight: 1.0, letterSpacing: -2, WebkitTextStroke: `${lay.w * 0.018}px ${TINTA}`, paintOrder: "stroke fill", textShadow: `0 ${lay.w * 0.012}px 0 ${TINTA}` }}>FYRE</div>
                  <div style={{ fontSize: lay.w * 0.17, lineHeight: 1.0, letterSpacing: -2, WebkitTextStroke: `${lay.w * 0.018}px ${TINTA}`, paintOrder: "stroke fill", textShadow: `0 ${lay.w * 0.012}px 0 ${TINTA}` }}>FESTIVAL</div>
                  <div style={{ marginTop: lay.w * 0.03, display: "inline-block", background: KUNING, color: TINTA, border: `${lay.w * 0.01}px solid ${TINTA}`, borderRadius: 24, padding: `0 ${lay.w * 0.05}px`, fontSize: lay.w * 0.1, boxShadow: `0 ${lay.w * 0.012}px 0 ${TINTA}` }}>— 2017 —</div>
                </div>
              ) : null}
              <Teks caps={CAPS} t={t} lay={lay} kunci={KEY_CAPS} />
            </Skin>
          );
        }}
      >
        {ready ? (
          <>
            <Pulau kam={kam} t={t} sepi={sepi} mood={mood} spanduk={spanduk} jatuh={jatuh} />
            {sid[0] === "e" && sid !== "e5" && sid !== "e6" && sid !== "e4" ? (
              <group position={[1.3, 0, -6.3]}>
                <Kotak u={[2.0, 2.4, 0.08]} p={[0, 1.7, 0]} m={cel("#FFFFFF", texLineup())} garis={0.01} />
                <Kotak u={[0.08, 0.5, 0.08]} p={[-0.8, 0.25, 0]} m={cel("#5E6377")} /><Kotak u={[0.08, 0.5, 0.08]} p={[0.8, 0.25, 0]} m={cel("#5E6377")} />
              </group>
            ) : null}
            {sid[0] === "e" && sid !== "e5" && sid !== "e6" && sid !== "e4" ? [0, 1, 2].map((i) => {
              const k = ease.out(remap(t, T.musisi + 0.3 + i * 0.5, T.musisi + 0.6 + i * 0.5));
              return k > 0.01 ? <Papan key={i} pos={[1.15, 2.05 - i * 0.4, -6.2]} kam={kam} skala={0.95 * k}><Bag g={SILANG[0]} m={cat(MERAH)} s={0.28} muka /><Bag g={SILANG[1]} m={cat(MERAH)} s={0.28} muka /></Papan> : null;
            }) : null}
            {sid[0] === "e" && (sid === "e5" || sid === "e6") ? (
              <group position={[0, 0, 1.5]} rotation={[-1.5 * ease.in(remap(t, T.sembunyi + 0.6, T.sembunyi + 1.6)), 0, 0]}>
                <Kotak u={[0.1, 1.4, 0.1]} p={[-1.0, 0.7, -0.1]} m={cel("#5E6377")} /><Kotak u={[0.1, 1.4, 0.1]} p={[1.0, 0.7, -0.1]} m={cel("#5E6377")} />
                <Kotak u={[2.5, 3.1, 0.1]} p={[0, 2.5, 0]} m={cel("#FFFFFF", texIklan())} garis={0.012} />
              </group>
            ) : null}
            {sid === "b10" ? Array.from({ length: 5 }, (_, i) => { const k = ease.out(remap(t, T.tiket + 0.5 + i * 0.35, T.tiket + 1.0 + i * 0.35)) * (i === 4 ? 1 + 1.2 * ease.out(remap(t, T.harga, T.harga + 0.6)) : 1); return <Kotak key={i} u={[0.26, Math.max(0.01, (0.25 + i * 0.3) * k), 0.26]} p={[-3.25 - i * 0.32, (0.25 + i * 0.3) * k / 2, 4.5]} m={cel(i === 4 ? "#58A873" : "#FFD84A")} garis={0.01} />; }) : null}
            {sid === "b10" ? [0, 1, 2, 3].map((i) => { const k = remap(t, T.tiket + 0.2 + i * 0.3, T.tiket + 1.1 + i * 0.3); return k > 0 && k < 1 ? <Papan key={i} pos={[mix(-3.8, -5.3 - i * 0.6, ease.inOut(k)), 1.6 + Math.sin(Math.PI * k) * 0.9, 3.4]} kam={kam} skala={1.3} surya={surya}><Tiket /></Papan> : null; }) : null}
            {sid === "b8" || sid === "b9" ? (
              <group position={[4.4, 0, 3.3]}>
                {[-0.25, 0, 0.25].map((x, i) => <Tabung key={i} r={0.02} h={1.3} p={[x * 1.0, 0.65, (i - 1) * 0.1]} m={cel("#1B1E3C")} rot={[0, 0, x * 0.5]} />)}
                <Kotak u={[0.35, 0.28, 0.5]} p={[0, 1.4, 0]} m={cel("#2A2D4A")} garis={0.008} /><Tabung r={0.09} h={0.28} p={[0, 1.4, 0.4]} m={cel("#1B1E3C")} rot={[Math.PI / 2, 0, 0]} />
              </group>
            ) : null}
            {(sid === "b7" || sid === "b8") && (Math.floor(t * 4) % 4 === 0) ? <Papan pos={[0.3, 2.0, 3.8]} kam={kam} skala={4}><Rupa2D {...BULAT_KECIL} warna="#FFFFFF" tinta="#FFE27A" /></Papan> : null}
            {figs}
            <CameraRig shot={shot} near={0.3} far={900} />
            <Pasca shot={shot} frame={frame} />
          </>
        ) : null}
      </Stage3D>
    );
  }
  // ============ C · belakang panggung
  if (set === "C") {
    const k = t - T.balik;
    const mvA: Mv[] = [[T.balik, T.balik + 2.6, [-4.5, 0, 0.6], [3.5, 0, 0.6]], [T.balik + 2.8, T.balik + 5.4, [3.5, 0, 0.6], [-3.5, 0, 0.8]], [T.balik + 5.6, T.balik + 8.2, [-3.5, 0, 0.8], [3.0, 0, 0.5]]];
    jalanOrang("kuli1", PEKERJA("#E5483A"), mvA, [-4.5, 0, 0.6], POSE.lemas, RAUT.cemas, { benih: 80, pegang: { dpn: <Dus /> } });
    const mvB: Mv[] = [[T.balik + 1.0, T.balik + 3.6, [3.8, 0, 1.4], [-3.0, 0, 1.4]], [T.balik + 3.9, T.balik + 6.6, [-3.0, 0, 1.4], [2.6, 0, 1.3]]];
    jalanOrang("kuli2", PEKERJA("#35C3A8"), mvB, [3.8, 0, 1.4], POSE.lemas, RAUT.cemas, { benih: 81, pegang: { dpn: <Dus /> } });
    orang("kuli3", PEKERJA("#3F6FD8"), [-0.6, 0, -0.4], urut(t, [[T.balik, POSE.tunjukkan], [T.balik + 1.5, POSE.pikir, 0.3], [T.siap, POSE.lemas, 0.4]]), urutRaut(t, [[T.balik, RAUT.cemas], [T.siap, RAUT.perih]]), { benih: 82 });
    orang("kuli4", PEKERJA("#F2B24A"), [1.4, 0, -0.9], urut(t, [[T.balik, POSE.angkat], [T.balik + 0.8, POSE.kaget, 0.3], [T.balik + 1.6, POSE.angkat, 0.3], [T.siap, POSE.lemas, 0.4]]), urutRaut(t, [[T.balik, RAUT.kaget], [T.siap + 0.6, RAUT.cemas]]), { benih: 83 });
    return (
      <Stage3D background="#C9A9E6" overlay={(_k, lay) => (
        <Skin><Watermark lay={lay} />
          <Chip teks="BELUM SIAP" di={[lay.w / 2, lay.h * 0.27]} t={t} a={T.siap + 0.9} b={T.tiba - 0.1} warna={MERAH} putar={-4} />
          <Teks caps={CAPS} t={t} lay={lay} kunci={KEY_CAPS} />
        </Skin>
      )}>
        {ready ? (<><Belakang kam={kam} t={t} />{figs}<CameraRig shot={shot} near={0.3} far={900} /><Pasca shot={shot} frame={frame} /></>) : null}
      </Stage3D>
    );
  }
  // ============ D · kemah kedatangan
  if (set === "D") {
    const kopor = <Dus />;
    const v: [string, Rupa, number, number, Raut, Raut, Pose][] = [
      ["v1", TAMU("#F26FA8", "belah", "#F2C79C", "#3A2A22"), -1.8, 0, RAUT.senang, RAUT.kaget, POSE.kaget],
      ["v2", TAMU("#3F6FD8", "cepak"), -0.4, 1, RAUT.ramah, RAUT.kesal, POSE.pinggang],
      ["v3", TAMU("#35C9A8", "hijab", "#D9A273", "#FFF3D6"), 1.0, 2, RAUT.yakin, RAUT.senang, POSE.tunjuk],
      ["v4", TAMU("#F2B24A", "belah", "#9A6A45"), 2.2, 3, RAUT.senang, RAUT.datar, POSE.lemas],
    ];
    v.forEach(([n, rupa, x, i, r1, r2, p2]) => {
      const a = T.tiba + i * 0.3, tujuan: V3 = [x, 0, 0.3 - (i % 2) * 0.8];
      const mv: Mv[] = [[a, a + 1.9, [x + (i % 2 ? 4 : -4), 0, tujuan[2] + 1.5], tujuan]];
      const asal: V3 = [x + (i % 2 ? 4 : -4), 0, tujuan[2] + 1.5];
      const diam = urut(t, [[0, POSE.diri], [T.tidakVila, POSE.diri], [T.tidakVila + 0.35, p2, 0.3], [T.tenda + 0.3, i % 2 ? POSE.lipat : POSE.kaget, 0.3]]);
      // v3 memotret, v4 duduk menunggu: pengalaman tiap orang tidak sama
      const ras = urutRaut(t, [[0, r1], [T.tidakVila + 0.35, r2], [T.tenda + 0.5, i === 2 ? RAUT.senang : i === 3 ? RAUT.datar : i === 0 ? RAUT.cemas : RAUT.kesal]]);
      jalanOrang(n, rupa, mv, asal, diam, ras, { benih: 90 + i, pegang: { dpn: t < T.tidakVila + 1.5 && i < 2 ? kopor : i === 2 && t > T.tidakVila + 0.4 ? <Ponsel /> : undefined } });
    });
    // antrean kabin (T.fasil)
    if (t >= T.fasil - 0.5) [4.2, 5.0, 5.8].forEach((x, i) => orang(`ant${i}`, [TAMU("#9A6BB8", "cepak"), TAMU("#E5483A", "belah"), TAMU("#5BA0D9", "hijab", "#F2C79C", "#2A2B45")][i], [x, 0, -0.2 - i * 0.05], urut(t, [[T.fasil, POSE.lipat], [T.fasil + 0.8 + i * 0.3, i === 1 ? POSE.pikir : POSE.lemas, 0.4]]), urutRaut(t, [[T.fasil, RAUT.datar], [T.fasil + 1, i === 0 ? RAUT.cemas : RAUT.datar]]), { benih: 100 + i }));
    // yang makan
    if (t >= T.makanan - 0.4) orang("makan", TAMU("#58A873", "cepak"), [-3.8, 0, 0.3], urut(t, [[T.makanan, POSE.angkatGelas, 0.3], [T.sandwich, POSE.lipat, 0.3]]), urutRaut(t, [[T.makanan, RAUT.datar], [T.sandwich, RAUT.kaget]]), { benih: 110, pegang: { dpn: t < T.sandwich - 0.3 ? <Dus /> : undefined } });
    const kejut = sid === "d6" ? win(t, T.sandwich - 0.02, T.sandwich + 0.75, 0.12) : 0;
    return (
      <Stage3D background="#C9A9E6" overlay={(_k, lay) => {
        const proj = projector(shot, lay.w, lay.h);
        const P = (w: V3): Pt => proj(new Vector3(w[0], w[1], w[2]));
        const top: Pt = [lay.w / 2, lay.h * 0.27];
        return (
          <Skin><Watermark lay={lay} />
            <GarisFokus o={kejut} t={t} lay={lay} pusat={P([-5.4, 1.05, -0.1])} />
            <Chip teks="BUKAN VILA" di={top} t={t} a={T.tidakVila + 0.6} b={T.tenda - 0.1} warna={MERAH} putar={-3} />
            <Chip teks="TENDA DARURAT" di={top} t={t} a={T.tenda + 0.35} b={T.fasil - 0.1} />
            <Chip teks="FASILITAS KURANG" di={top} t={t} a={T.fasil + 0.2} b={T.makanan - 0.1} warna="#FFB38A" />
            <Chip teks="SANDWICH KEJU" di={top} t={t} a={T.sandwich + 0.3} b={T.viral - 0.05} />
            <Chip teks="VIRAL!" di={top} t={t} a={T.viral + 0.1} b={T.musisi - 0.1} warna={MERAH} putar={-5} />
            <div style={{ position: "absolute", left: 40, right: 40, bottom: 56, textAlign: "center", fontFamily: HURUF, fontWeight: 700, fontSize: lay.w * 0.022, color: "#fff", opacity: 0.9 * win(t, T.tiba + 0.4, T.musisi - 0.4, 0.4), WebkitTextStroke: `${lay.w * 0.006}px ${TINTA}`, paintOrder: "stroke fill" }}>Ilustrasi kondisi terdokumentasi; pengalaman tiap pengunjung bisa berbeda</div>
            <Teks caps={CAPS} t={t} lay={lay} kunci={KEY_CAPS} />
          </Skin>
        );
      }}>
        {ready ? (
          <>
            <Kemah kam={kam} t={t} />
            <Papan pos={[-5.4, 0.9, -0.1]} kam={kam} skala={sid === "d6" ? 1.05 : 0.9} surya={surya}><Sandwich /></Papan>
            {t >= T.viral - 0.1 ? Array.from({ length: 7 }, (_, i) => { const k = remap((t - T.viral * 1 + 0.1) * 1 + i * 0.0, 0, 1.8); const a = i * 0.9 + 0.4, u = (t - T.viral + i * 0.25) % 1.6; return u > 0 ? <Papan key={i} pos={[-5.4 + Math.cos(a) * u * 0.9, 1.0 + u * 0.8 + Math.sin(a) * 0.15, -0.1 + Math.sin(a) * u * 0.4]} kam={kam} skala={3 - u}><Rupa2D {...TITIK} warna={i % 2 ? "#FF5A7A" : "#FFD84A"} tinta={TINTA} /></Papan> : null; }) : null}
            {figs}
            <CameraRig shot={shot} near={0.3} far={900} />
            <Pasca shot={shot} frame={frame} />
          </>
        ) : null}
      </Stage3D>
    );
  }
  // ============ G · ruang sidang
  const bayang = t < T.hukum ? "#2A2B55" : undefined;
  const ketok = Math.sin(Math.PI * remap(t, T.dihukum, T.dihukum + 0.3));
  orang("hakim", HAKIM, [0, 0.6, -4.2], urut(t, [[T.orang, POSE.diri], [T.hukum + 0.2, POSE.angkat, 0.3], [T.dihukum - 0.2, POSE.sodor, 0.3]]), urutRaut(t, [[T.orang, RAUT.datar], [T.dihukum, RAUT.kesal]]), { benih: 120 });
  orang("billy", BILLY, [0, 0, -0.6], urut(t, [[T.orang, POSE.diri], [T.hukum, POSE.lipat, 0.4], [T.dihukum, POSE.lemas, 0.4]]), urutRaut(t, [[T.orang, RAUT.datar], [T.hukum, RAUT.cemas], [T.dihukum, RAUT.sedih]]), { benih: 121, rona: bayang });
  return (
    <Stage3D background="#2A1C14" overlay={(_k, lay) => {
      const proj = projector(shot, lay.w, lay.h);
      const P = (w: V3): Pt => proj(new Vector3(w[0], w[1], w[2]));
      const hb = P(H.billy.kepalaDunia);
      return (
        <Skin><Watermark lay={lay} />
          <Chip teks="BILLY McFARLAND" di={[lay.w / 2, Math.max(lay.h * 0.16, hb[1] - 190)]} t={t} a={T.hukum + 0.1} b={T.dihukum - 0.1} />
          <Chip teks="DIHUKUM: PENIPUAN" di={[lay.w / 2, lay.h * 0.27]} t={t} a={T.dihukum + 0.1} b={T.mimpi - 0.1} warna={MERAH} putar={-4} />
          <Teks caps={CAPS} t={t} lay={lay} kunci={KEY_CAPS} />
        </Skin>
      );
    }}>
      {ready ? (
        <>
          <Sidang />
          <Papan pos={[-0.7, 1.7 + 0.0, -3.5]} kam={kam} skala={2.2}><group position={[0, 0.0, 0]} rotation={[0, 0, 0.5 - 1.0 * ketok]}><Bag g={pita([[0, 0], [0.12, -0.12]], 0.02)} m={cat("#7A4E22")} muka /><Rupa2D {...R(0.1, 0.06, 0.008, 0.006)} warna="#B4763E" p={[-0.02, 0.03]} r={0.4} /></group></Papan>
          {figs}
          <CameraRig shot={shot} near={0.3} far={900} />
          <Pasca shot={shot} frame={frame} />
        </>
      ) : null}
    </Stage3D>
  );
};
