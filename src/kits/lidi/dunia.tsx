// LIDI kit — the 3D set: three-tone cel shading, a thin ink hull on the things near the figures (so the drawn figures
// and the built world read as one picture), patterned surfaces, a painted sky and drawn clouds.

import React, { useMemo } from "react";
import { Quaternion, Vector3 } from "three";
import { BackSide, BoxGeometry, CanvasTexture, CylinderGeometry, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, RepeatWrapping, SRGBColorSpace, SphereGeometry, type Material, type Texture } from "three";
import { Papan, Rupa2D, TINTA, bentuk, bulat, type P2, type V3 } from "./tokoh.tsx";

export const G = { kotak: new BoxGeometry(1, 1, 1), tabung: new CylinderGeometry(1, 1, 1, 20), bidang: new PlaneGeometry(1, 1), bola: new SphereGeometry(1, 24, 16), kerucut: new CylinderGeometry(0, 1, 1, 7) };

// ---- materials -------------------------------------------------------------------------------------------------------------
/** A soft matte surface (smooth light falloff, soft shadows, ambient occlusion from the post chain). */
export const cel = (hex: string, map?: Texture, o: { kasar?: number; pancar?: string; kuatPancar?: number } = {}) =>
  new MeshStandardMaterial({ color: hex, map: map ?? null, roughness: o.kasar ?? 0.86, metalness: 0, emissive: o.pancar ?? "#000000", emissiveIntensity: o.kuatPancar ?? 0 });
export const M_GARIS = new MeshBasicMaterial({ color: TINTA, side: BackSide });

/** seeded random */
export const rng = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

// ---- surfaces, painted once on a canvas ------------------------------------------------------------------------------------
type C2 = CanvasRenderingContext2D;
const tex = (w: number, h: number, draw: (c: C2) => void, ulang?: P2) => {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  draw(cv.getContext("2d")!);
  const t = new CanvasTexture(cv);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 16;
  if (ulang) { t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(ulang[0], ulang[1]); }
  return t;
};
/** lighten (+) or darken (−) a hex colour */
const geser = (hex: string, d: number) => {
  const n = parseInt(hex.slice(1), 16), f = (v: number) => Math.max(0, Math.min(255, Math.round(v + d * 255)));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
};
/** fine grain: what keeps a flat colour from looking like plastic */
const bintik = (c: C2, w: number, h: number, n: number, kuat: number, seed: number) => {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    c.fillStyle = r() > 0.5 ? `rgba(255,255,255,${kuat * r()})` : `rgba(40,25,20,${kuat * r()})`;
    const s = 1 + r() * 3;
    c.fillRect(r() * w, r() * h, s, s * (0.6 + r()));
  }
};
/** soft large blotches (plaster, worn paint) */
const bercak = (c: C2, w: number, h: number, n: number, kuat: number, seed: number) => {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = r() * w, y = r() * h, rad = (0.08 + r() * 0.22) * w, g = c.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, r() > 0.5 ? `rgba(255,250,235,${kuat})` : `rgba(90,60,40,${kuat})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = g; c.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
};
/** paving stones in a running bond, every stone its own tone */
export const texPaving = (ulang: P2, dasar = "#D9C19A", nat = "#7E6646") => tex(512, 512, (c) => {
  const r = rng(7), n = 4, s = 512 / n;
  c.fillStyle = nat; c.fillRect(0, 0, 512, 512);
  for (let y = 0; y < n * 2; y++) for (let x = -1; x <= n; x++) {
    const px = (x + (y % 2) * 0.5) * s, py = y * (s / 2), tone = (r() - 0.5) * 0.11;
    c.fillStyle = geser(dasar, tone);
    c.beginPath(); c.roundRect(px + 4, py + 4, s - 8, s / 2 - 8, 9); c.fill();
    c.fillStyle = "rgba(255,255,255,0.13)"; c.fillRect(px + 8, py + 6, s - 16, 4);
    c.fillStyle = "rgba(70,45,25,0.13)"; c.fillRect(px + 8, py + s / 2 - 12, s - 16, 5);
  }
  bintik(c, 512, 512, 2600, 0.11, 3);
}, ulang);
/** asphalt / ground cover: a colour with grain */
export const texButir = (ulang: P2, dasar: string, kuat = 0.14) => tex(256, 256, (c) => { c.fillStyle = dasar; c.fillRect(0, 0, 256, 256); bercak(c, 256, 256, 10, 0.05, 2); bintik(c, 256, 256, 2200, kuat, 9); }, ulang);
/** awning cloth: stripes with the soft roll of folds */
export const texGaris = (ulang: P2, a = "#D9523F", b = "#FBEBCB") => tex(256, 64, (c) => {
  for (let i = 0; i < 2; i++) {
    c.fillStyle = i ? b : a; c.fillRect(i * 128, 0, 128, 64);
    const g = c.createLinearGradient(i * 128, 0, i * 128 + 128, 0);
    g.addColorStop(0, "rgba(60,20,10,0.16)"); g.addColorStop(0.35, "rgba(255,255,255,0.10)"); g.addColorStop(1, "rgba(60,20,10,0.12)");
    c.fillStyle = g; c.fillRect(i * 128, 0, 128, 64);
  }
  bintik(c, 256, 64, 500, 0.06, 4);
}, ulang);
/** planks with grain, every board its own tone */
export const texPapan = (ulang: P2, dasar = "#C4884C", nat = "#4E2E12") => tex(512, 512, (c) => {
  const r = rng(21), n = 5, h = 512 / n;
  for (let i = 0; i < n; i++) {
    c.fillStyle = geser(dasar, (r() - 0.5) * 0.12); c.fillRect(0, i * h, 512, h);
    c.lineWidth = 1.6;
    for (let k = 0; k < 13; k++) {
      const y0 = i * h + 6 + r() * (h - 12), amp = 2 + r() * 5, f = 0.008 + r() * 0.012, ph = r() * 6;
      c.strokeStyle = r() > 0.4 ? "rgba(90,50,20,0.22)" : "rgba(255,225,180,0.2)";
      c.beginPath();
      for (let x = 0; x <= 512; x += 16) { const y = y0 + Math.sin(x * f + ph) * amp; if (x) c.lineTo(x, y); else c.moveTo(x, y); }
      c.stroke();
    }
    c.fillStyle = "rgba(255,235,200,0.2)"; c.fillRect(0, i * h + 3, 512, 4);
    c.fillStyle = nat; c.fillRect(0, i * h - 3, 512, 6);
    const jx = r() * 512; c.fillRect(jx, i * h, 5, h);
  }
  bintik(c, 512, 512, 1500, 0.07, 5);
}, ulang);
/** a painted wall: blotchy plaster, grime rising from the foot, an optional tiled dado */
export const texDinding = (dasar: string, o: { keramik?: string; seed?: number } = {}) => tex(512, 512, (c) => {
  c.fillStyle = dasar; c.fillRect(0, 0, 512, 512);
  bercak(c, 512, 512, 16, 0.07, o.seed ?? 1);
  if (o.keramik) {
    const y0 = 512 * 0.6, n = 8, s = 512 / n;
    for (let y = 0; y < 4; y++) for (let x = 0; x < n; x++) {
      c.fillStyle = geser(o.keramik, ((x + y) % 2 ? 0.05 : -0.03)); c.fillRect(x * s + 2, y0 + y * s * 0.8 + 2, s - 4, s * 0.8 - 4);
      c.fillStyle = "rgba(255,255,255,0.22)"; c.fillRect(x * s + 5, y0 + y * s * 0.8 + 4, s - 10, 4);
    }
    c.fillStyle = geser(o.keramik, -0.2); c.fillRect(0, y0 - 7, 512, 9);
  }
  const g = c.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, "rgba(255,245,225,0.10)"); g.addColorStop(0.55, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(80,50,30,0.26)");
  c.fillStyle = g; c.fillRect(0, 0, 512, 512);
  bintik(c, 512, 512, 2200, 0.07, (o.seed ?? 1) + 11);
});
/** clay roof tiles */
export const texGenteng = (ulang: P2, dasar = "#B9573A") => tex(256, 256, (c) => {
  const r = rng(31);
  c.fillStyle = geser(dasar, -0.16); c.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 5; y++) for (let x = -1; x < 4; x++) {
    const px = (x + (y % 2) * 0.5) * 64, py = y * 51.2;
    c.fillStyle = geser(dasar, (r() - 0.5) * 0.14);
    c.beginPath(); c.roundRect(px + 2, py, 60, 49, [4, 4, 22, 22]); c.fill();
    c.fillStyle = "rgba(255,220,190,0.2)"; c.fillRect(px + 8, py + 3, 48, 4);
  }
  bintik(c, 256, 256, 700, 0.09, 6);
}, ulang);
/** a packet on a shelf: a band and a dot, tinted by the material colour */
export const texKemasan = () => tex(128, 128, (c) => {
  c.fillStyle = "#FFFFFF"; c.fillRect(0, 0, 128, 128);
  c.fillStyle = "rgba(255,255,255,1)"; c.fillRect(0, 0, 128, 128);
  c.fillStyle = "rgba(0,0,0,0.20)"; c.fillRect(0, 78, 128, 26);
  c.fillStyle = "rgba(255,255,255,0.75)"; c.beginPath(); c.arc(64, 44, 22, 0, 7); c.fill();
  const g = c.createLinearGradient(0, 0, 128, 0); g.addColorStop(0, "rgba(0,0,0,0.14)"); g.addColorStop(0.3, "rgba(255,255,255,0.08)"); g.addColorStop(1, "rgba(0,0,0,0.12)");
  c.fillStyle = g; c.fillRect(0, 0, 128, 128);
});
/** a painted sign */
export const texTulisan = (teks: string, o: { font: string; latar?: string; warna?: string; tepi?: string; w?: number; h?: number; ukuran?: number }) => tex(o.w ?? 1024, o.h ?? 256, (c) => {
  const w = o.w ?? 1024, h = o.h ?? 256;
  c.fillStyle = o.tepi ?? TINTA; c.fillRect(0, 0, w, h);
  c.fillStyle = o.latar ?? "#F2C84B"; c.fillRect(12, 12, w - 24, h - 24);
  bercak(c, w, h, 8, 0.08, 14);
  c.fillStyle = o.warna ?? TINTA; c.textAlign = "center"; c.textBaseline = "middle";
  c.font = `800 ${o.ukuran ?? Math.round(h * 0.56)}px ${o.font}`;
  c.fillText(teks, w / 2, h / 2 + h * 0.04);
  bintik(c, w, h, 900, 0.06, 15);
});

// ---- solids with an ink hull -----------------------------------------------------------------------------------------------
/** A box: `u` = size, `p` = its centre. `garis` = ink edge in metres (0 = none; far scenery needs none). */
export const Kotak: React.FC<{ u: V3; p: V3; m: Material; garis?: number; rot?: V3; bayang?: boolean }> = ({ u, p, m, garis = 0, rot, bayang = true }) => (
  <group position={p} rotation={rot}>
    <mesh geometry={G.kotak} material={m} scale={u} castShadow={bayang} receiveShadow />
    {garis > 0 ? <mesh geometry={G.kotak} material={M_GARIS} scale={[u[0] + garis * 2, u[1] + garis * 2, u[2] + garis * 2]} /> : null}
  </group>
);
/** An upright cylinder: radius `r` (top radius `r2`), height `h`, `p` = its centre. */
export const Tabung: React.FC<{ r: number; h: number; p: V3; m: Material; garis?: number; rot?: V3 }> = ({ r, h, p, m, garis = 0, rot }) => (
  <group position={p} rotation={rot}>
    <mesh geometry={G.tabung} material={m} scale={[r, h, r]} castShadow receiveShadow />
    {garis > 0 ? <mesh geometry={G.tabung} material={M_GARIS} scale={[r + garis, h + garis * 2, r + garis]} /> : null}
  </group>
);

// ---- light, sky, clouds ----------------------------------------------------------------------------------------------------
export type Suasana = { langit: [string, string, string]; surya: string; kuat: number; isi: [string, string]; kuatIsi: number; balik: string; kuatBalik: number; kabut: string; az: number; el: number };
export const SUASANA: Record<string, Suasana> = {
  /** late afternoon: a low warm sun from the side, cool blue in the shadows */
  /** night: a cool moon, deep blue fill; bring your own lamps */
  malam: { langit: ["#0B1030", "#1B2760", "#3A4A92"], surya: "#9DB4FF", kuat: 1.5, isi: ["#3F54A8", "#20254A"], kuatIsi: 1.0, balik: "#5B6FC8", kuatBalik: 0.35, kabut: "#1E2858", az: 48, el: 46 },
  sore: { langit: ["#5B7FD8", "#C9A9E6", "#FFC79A"], surya: "#FFC489", kuat: 4.0, isi: ["#B7A6FF", "#F5B98C"], kuatIsi: 1.3, balik: "#A58BFF", kuatBalik: 0.85, kabut: "#F6D3BE", az: -52, el: 24 },
  siang: { langit: ["#2F86E6", "#8CC6F7", "#E2F3FF"], surya: "#FFEFD2", kuat: 4.2, isi: ["#9FC0FF", "#F2D9B0"], kuatIsi: 1.15, balik: "#7FA8FF", kuatBalik: 0.6, kabut: "#DCEEFF", az: -40, el: 55 },
};
const D = Math.PI / 180;
/** the sun's azimuth in radians, for `Tokoh surya` */
export const azSurya = (s: Suasana) => s.az * D;
const AWAN = bentuk(bulat([[-0.9, 0], [0.9, 0], [1.0, 0.28], [0.5, 0.36], [0.35, 0.62], [-0.2, 0.7], [-0.45, 0.42], [-0.95, 0.34]], 0.2, 7), 0.035);

export const Langit: React.FC<{ s: Suasana; kam: V3; t: number; luas?: number; awan?: boolean; bintang?: boolean }> = ({ s, kam, t, luas = 16, awan = true, bintang = false }) => {
  const sky = useMemo(() => new MeshBasicMaterial({ map: (() => {
    const cv = document.createElement("canvas"); cv.width = bintang ? 2048 : 4; cv.height = bintang ? 1024 : 512;
    const c = cv.getContext("2d")!, g = c.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, s.langit[0]); g.addColorStop(0.3, s.langit[0]); g.addColorStop(0.44, s.langit[1]); g.addColorStop(0.5, s.langit[2]); g.addColorStop(1, s.langit[2]);
    c.save(); c.scale(1, cv.height / 512); c.fillStyle = g; c.fillRect(0, 0, cv.width, 512); c.restore();
    if (bintang) { const r = rng(77); for (let i = 0; i < 520; i++) { const y = r() * cv.height * 0.44, rad = 0.7 + r() * r() * 2.4; c.fillStyle = `rgba(255,${235 + r() * 20},${200 + r() * 55},${0.35 + r() * 0.65})`; c.beginPath(); c.arc(r() * cv.width, y, rad, 0, 7); c.fill(); } }
    const tx = new CanvasTexture(cv); tx.colorSpace = SRGBColorSpace; return tx;
  })(), side: BackSide, fog: false, depthWrite: false }), [s, bintang]);
  const sun: V3 = [Math.sin(s.az * D) * Math.cos(s.el * D) * 60, Math.sin(s.el * D) * 60, Math.cos(s.az * D) * Math.cos(s.el * D) * 60];
  return (
    <>
      <mesh geometry={G.bola} material={sky} scale={420} renderOrder={-10} />
      <hemisphereLight args={[s.isi[0], s.isi[1], s.kuatIsi]} />
      <directionalLight color={s.surya} intensity={s.kuat} position={sun} castShadow shadow-mapSize={[4096, 4096]} shadow-bias={-0.0004} shadow-normalBias={0.03} shadow-radius={5} shadow-blurSamples={16}
        shadow-camera-left={-luas} shadow-camera-right={luas} shadow-camera-top={luas} shadow-camera-bottom={-luas} shadow-camera-near={1} shadow-camera-far={160} />
      {/* the sky's bounce into the shadow side: cool against the warm sun */}
      <directionalLight color={s.balik} intensity={s.kuatBalik} position={[-sun[0], sun[1] * 0.7, -sun[2]]} />
      <fog attach="fog" args={[s.kabut, 22, 150]} />
      {awan ? [[-34, 21, -70, 9, 0.5], [22, 27, -80, 12, 0.35], [52, 17, -64, 7, 0.6], [-8, 34, -90, 10, 0.25]].map(([x, y, z, k, v], i) => (
        <Papan key={i} pos={[x + t * v, y, z]} kam={kam} skala={k}><Rupa2D {...AWAN} warna="#FFF6E6" tinta="#E9C9A6" /></Papan>
      )) : null}
    </>
  );
};

// ---- scenery ---------------------------------------------------------------------------------------------------------------
export const useBahan = (malam = false) => useMemo(() => ({
  aspal: cel("#FFFFFF", texButir([40, 5], "#5A5E6E", 0.2)), marka: cel("#EFE6D0"), kerb: cel("#C9C7C4"), rumput: cel("#FFFFFF", texButir([60, 18], "#86BC62", 0.16)),
  batang: cel("#8A5A3A"), daun: cel("#5BA552"), daun2: cel("#79BD5C"), genteng: cel("#FFFFFF", texGenteng([5, 3])), genteng2: cel("#FFFFFF", texGenteng([5, 3], "#9C4A38")),
  tiang: cel("#5E6377"), kaca: malam ? cel("#FFE2A0", undefined, { pancar: "#FFC766", kuatPancar: 2.2 }) : cel("#8CC4E2", undefined, { kasar: 0.25 }), pintu: cel("#7A4B2C"), putih: cel("#F4EDDD"),
  dinding: ["#EFD9B4", "#C9DED3", "#E9C3B0", "#D5D9E8", "#E8DFA8"].map((c, i) => cel("#FFFFFF", texDinding(c, { seed: i + 2 }))),
}), [malam]);
export type Bahan = ReturnType<typeof useBahan>;

/** a round-crowned tree */
export const Pohon: React.FC<{ p: V3; B: Bahan; s?: number; garis?: number }> = ({ p, B, s = 1, garis = 0 }) => (
  <group position={p} scale={s}>
    <Tabung r={0.14} h={1.7} p={[0, 0.85, 0]} m={B.batang} garis={garis} />
    {[[0, 2.5, 0, 1.05], [0.6, 2.2, 0.2, 0.75], [-0.55, 2.25, -0.15, 0.8], [0.1, 3.1, -0.1, 0.7]].map(([x, y, z, r], i) => (
      <group key={i} position={[x, y, z]}>
        <mesh geometry={G.bola} material={i % 2 ? B.daun2 : B.daun} scale={r} castShadow receiveShadow />
        {garis > 0 ? <mesh geometry={G.bola} material={M_GARIS} scale={r + garis * 1.5} /> : null}
      </group>
    ))}
  </group>
);
/** a small house with a tiled roof: w × h × d, front on +z */
export const Rumah: React.FC<{ p: V3; B: Bahan; u?: V3; warna?: number; rot?: number }> = ({ p, B, u = [5, 3.2, 5], warna = 0, rot = 0 }) => {
  const [w, h, d] = u, dinding = B.dinding[warna % B.dinding.length];
  return (
    <group position={p} rotation={[0, rot, 0]}>
      <Kotak u={[w, h, d]} p={[0, h / 2, 0]} m={dinding} />
      <mesh geometry={G.kotak} material={warna % 2 ? B.genteng2 : B.genteng} position={[0, h + 0.55, 0]} rotation={[0, 0, 0]} scale={[w + 0.7, 0.28, d + 0.7]} castShadow receiveShadow />
      <mesh geometry={G.kerucut} material={warna % 2 ? B.genteng2 : B.genteng} position={[0, h + 1.25, 0]} rotation={[0, Math.PI / 4, 0]} scale={[w * 0.74, 1.2, d * 0.74]} castShadow />
      <Kotak u={[0.95, 1.9, 0.08]} p={[-w * 0.2, 0.95, d / 2 + 0.03]} m={B.pintu} bayang={false} />
      <Kotak u={[1.2, 1.0, 0.08]} p={[w * 0.22, 1.7, d / 2 + 0.03]} m={B.kaca} bayang={false} />
      <Kotak u={[1.34, 0.1, 0.12]} p={[w * 0.22, 1.16, d / 2 + 0.05]} m={B.putih} bayang={false} />
    </group>
  );
};
/** a power pole with its cross-arm */
export const Tiang: React.FC<{ p: V3; B: Bahan }> = ({ p, B }) => (
  <group position={p}>
    <Tabung r={0.09} h={7} p={[0, 3.5, 0]} m={B.tiang} />
    <Kotak u={[1.5, 0.1, 0.1]} p={[0, 6.4, 0]} m={B.tiang} />
    <Kotak u={[0.34, 0.5, 0.3]} p={[0.22, 5.4, 0]} m={B.kerb} />
  </group>
);

// ---- more surfaces ---------------------------------------------------------------------------------------------------------
/** wallpaper: a lattice of diamonds with a dot in each */
export const texDindingKertas = (ulang: P2, a = "#E8C77A", b = "#D6A84C") => tex(256, 256, (c) => {
  c.fillStyle = a; c.fillRect(0, 0, 256, 256);
  c.strokeStyle = b; c.lineWidth = 7;
  for (let i = -2; i <= 4; i++) { c.beginPath(); c.moveTo(i * 128, 0); c.lineTo(i * 128 + 256, 256); c.stroke(); c.beginPath(); c.moveTo(i * 128, 256); c.lineTo(i * 128 + 256, 0); c.stroke(); }
  c.fillStyle = b;
  for (let y = 0; y <= 4; y++) for (let x = 0; x <= 4; x++) { c.beginPath(); c.ellipse(x * 64, y * 64 + (x % 2 ? 0 : 32) - 32, 9, 14, 0, 0, 7); c.fill(); }
  c.fillStyle = "rgba(255,245,210,0.5)";
  for (let y = 0; y <= 4; y++) for (let x = 0; x <= 4; x++) { c.beginPath(); c.arc(x * 64, y * 64 + (x % 2 ? 0 : 32) - 32, 4, 0, 7); c.fill(); }
  bintik(c, 256, 256, 900, 0.06, 41);
}, ulang);
/** a bordered carpet with a medallion */
export const texKarpet = (a = "#A8352F", b = "#E2B24C", d = "#2F4F7A") => tex(1024, 768, (c) => {
  c.fillStyle = a; c.fillRect(0, 0, 1024, 768);
  c.strokeStyle = b; c.lineWidth = 22; c.strokeRect(40, 40, 944, 688);
  c.strokeStyle = d; c.lineWidth = 12; c.strokeRect(78, 78, 868, 612);
  c.fillStyle = d; c.beginPath(); c.moveTo(512, 150); c.lineTo(820, 384); c.lineTo(512, 618); c.lineTo(204, 384); c.closePath(); c.fill();
  c.fillStyle = b; c.beginPath(); c.moveTo(512, 220); c.lineTo(728, 384); c.lineTo(512, 548); c.lineTo(296, 384); c.closePath(); c.fill();
  c.fillStyle = a; c.beginPath(); c.arc(512, 384, 92, 0, 7); c.fill();
  c.fillStyle = b;
  for (let i = 0; i < 14; i++) { c.beginPath(); c.arc(130 + i * 59, 110, 11, 0, 7); c.fill(); c.beginPath(); c.arc(130 + i * 59, 658, 11, 0, 7); c.fill(); }
  bintik(c, 1024, 768, 5000, 0.09, 43);
});
/** a checkered floor */
export const texCatur = (ulang: P2, a = "#E9E1CF", b = "#8E97A8") => tex(256, 256, (c) => {
  for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { c.fillStyle = (x + y) % 2 ? a : b; c.fillRect(x * 128, y * 128, 128, 128); c.fillStyle = "rgba(255,255,255,0.14)"; c.fillRect(x * 128 + 4, y * 128 + 4, 120, 5); }
  bintik(c, 256, 256, 1400, 0.08, 47);
}, ulang);
/** a city block front: rows of shuttered windows with balconies over a shop floor */
export const texGedung = (dasar = "#EAD9B8", lantai = 5, kolom = 5) => tex(512, 512, (c) => {
  c.fillStyle = dasar; c.fillRect(0, 0, 512, 512);
  bercak(c, 512, 512, 14, 0.06, 51);
  const hh = 420 / lantai, ww = 512 / kolom;
  for (let y = 0; y < lantai; y++) for (let x = 0; x < kolom; x++) {
    const px = x * ww + ww * 0.33, py = 12 + y * hh + hh * 0.22, w = ww * 0.34, h = hh * 0.56;
    c.fillStyle = "#F7F0E0"; c.fillRect(px - 5, py - 5, w + 10, h + 10);
    c.fillStyle = (x * 3 + y * 5) % 7 === 0 ? "#F4CF7A" : "#7F9BB2"; c.fillRect(px, py, w, h);
    c.fillStyle = "#A9BCC6"; c.fillRect(px - ww * 0.13, py, ww * 0.11, h); c.fillRect(px + w + ww * 0.02, py, ww * 0.11, h);
    c.fillStyle = "#2E3345"; c.fillRect(px - ww * 0.16, py + h + 3, w + ww * 0.32, 6);
  }
  c.fillStyle = geser(dasar, -0.1); c.fillRect(0, 432, 512, 6);
  for (let x = 0; x < kolom; x++) { c.fillStyle = x % 2 ? "#3F5E57" : "#7A3B34"; c.fillRect(x * ww + 8, 444, ww - 16, 68); c.fillStyle = "#F4CF7A"; c.fillRect(x * ww + 18, 462, ww - 36, 50); }
  bintik(c, 512, 512, 2600, 0.06, 53);
});
/** folds of a heavy curtain */
export const texTirai = (ulang: P2, a = "#B3312C") => tex(128, 16, (c) => {
  const g = c.createLinearGradient(0, 0, 128, 0);
  g.addColorStop(0, geser(a, -0.14)); g.addColorStop(0.3, geser(a, 0.08)); g.addColorStop(0.6, geser(a, -0.05)); g.addColorStop(1, geser(a, -0.14));
  c.fillStyle = g; c.fillRect(0, 0, 128, 16);
}, ulang);

// ---- a beam between two points, a lattice tower, a city block, room light ---------------------------------------------------
const _dir = new Vector3(), _up = new Vector3(0, 1, 0);
const batang = (a: V3, b: V3, w: number) => {
  _dir.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const len = _dir.length();
  return { p: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2] as V3, q: new Quaternion().setFromUnitVectors(_up, _dir.divideScalar(len)), s: [w, len, w] as V3 };
};
export const Batang: React.FC<{ a: V3; b: V3; w: number; m: Material; garis?: number }> = ({ a, b, w, m, garis = 0 }) => {
  const k = batang(a, b, w);
  return (
    <group position={k.p} quaternion={k.q}>
      <mesh geometry={G.kotak} material={m} scale={k.s} castShadow receiveShadow />
      {garis > 0 ? <mesh geometry={G.kotak} material={M_GARIS} scale={[w + garis * 2, k.s[1] + garis * 2, w + garis * 2]} /> : null}
    </group>
  );
};
/** A wrought-iron lattice tower on four splayed legs, `tinggi` metres tall, its foot centred on `p`. */
export const MenaraBesi: React.FC<{ p: V3; tinggi?: number; m: Material; m2?: Material }> = ({ p, tinggi: H = 46, m, m2 }) => {
  const bagian = useMemo(() => {
    const w = (h: number) => H * (0.205 * (1 - h) ** 2.3 + 0.007);
    const hs = [0, 0.065, 0.13, 0.19, 0.25, 0.31, 0.38, 0.46, 0.54, 0.62, 0.7, 0.78, 0.86, 0.93];
    const sudut: P2[] = [[1, 1], [1, -1], [-1, -1], [-1, 1]];
    const out: ReturnType<typeof batang>[] = [];
    const P = (i: number, k: number): V3 => [sudut[k % 4][0] * w(hs[i]), H * hs[i], sudut[k % 4][1] * w(hs[i])];
    for (let i = 0; i < hs.length - 1; i++) {
      const tebal = H * (0.016 - 0.009 * hs[i]);
      for (let k = 0; k < 4; k++) {
        out.push(batang(P(i, k), P(i + 1, k), i < 3 ? tebal * 1.9 : tebal));
        if (i >= 3) {
          out.push(batang(P(i, k), P(i, k + 1), tebal * 0.7));
          out.push(batang(P(i, k), P(i + 1, k + 1), tebal * 0.5), batang(P(i, k + 1), P(i + 1, k), tebal * 0.5));
        } else {
          // the open legs: an arch springing between them, struts inside each leg
          const a = P(i, k), b = P(i, k + 1), a1 = P(i + 1, k), b1 = P(i + 1, k + 1), f = 0.2 + i * 0.1, f1 = 0.2 + (i + 1) * 0.1;
          const ke = (u: V3, v: V3, t: number): V3 => [mixN(u[0], v[0], t), u[1], mixN(u[2], v[2], t)];
          out.push(batang(ke(a, b, f), ke(a1, b1, f1), tebal), batang(ke(b, a, f), ke(b1, a1, f1), tebal));
          out.push(batang(a, ke(a1, b1, f1), tebal * 0.5), batang(ke(a, b, f), a1, tebal * 0.5), batang(b, ke(b1, a1, f1), tebal * 0.5), batang(ke(b, a, f), b1, tebal * 0.5));
        }
      }
    }
    return { out, w };
  }, [H]);
  const dek = (h: number, t: number) => <mesh geometry={G.kotak} material={m2 ?? m} position={[0, H * h, 0]} scale={[bagian.w(h) * 2 + H * 0.03, t, bagian.w(h) * 2 + H * 0.03]} castShadow receiveShadow />;
  return (
    <group position={p}>
      {bagian.out.map((k, i) => <mesh key={i} geometry={G.kotak} material={m} position={k.p} quaternion={k.q} scale={k.s} castShadow />)}
      {dek(0.19, H * 0.022)}{dek(0.38, H * 0.016)}{dek(0.93, H * 0.02)}
      <mesh geometry={G.kerucut} material={m} position={[0, H * 0.985, 0]} scale={[H * 0.012, H * 0.09, H * 0.012]} />
    </group>
  );
};
const mixN = (a: number, b: number, t: number) => a + (b - a) * t;
/** a city block: a textured front, a slate mansard and chimneys */
export const Gedung: React.FC<{ p: V3; u: V3; m: Material; atap: Material; rot?: number }> = ({ p, u, m, atap, rot = 0 }) => (
  <group position={p} rotation={[0, rot, 0]}>
    <Kotak u={u} p={[0, u[1] / 2, 0]} m={m} />
    <Kotak u={[u[0] + 0.5, 0.25, u[2] + 0.5]} p={[0, u[1] + 0.12, 0]} m={atap} />
    <Kotak u={[u[0] - 0.6, 1.5, u[2] - 0.6]} p={[0, u[1] + 0.95, 0]} m={atap} />
    {[-0.3, 0.25].map((k) => <Kotak key={k} u={[0.7, 1.3, 0.7]} p={[u[0] * k, u[1] + 2.2, 0]} m={m} />)}
  </group>
);
/** light for a room: a soft warm fill, one shadow-casting key, and the lamps you list */
export const CahayaRuang: React.FC<{ lampu?: V3[]; kuat?: number; isi?: [string, string]; latar?: string }> = ({ lampu = [], kuat = 13, isi = ["#FFE9CC", "#A88468"], latar = "#3A2A22" }) => (
  <>
    <color attach="background" args={[latar]} />
    <hemisphereLight args={[isi[0], isi[1], 1.25]} />
    <directionalLight color="#FFE4BE" intensity={1.7} position={[-7, 10, 9]} castShadow shadow-mapSize={[4096, 4096]} shadow-bias={-0.0004} shadow-normalBias={0.03} shadow-radius={6} shadow-blurSamples={16}
      shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={12} shadow-camera-bottom={-12} shadow-camera-near={1} shadow-camera-far={60} />
    {lampu.map((p, i) => <pointLight key={i} color="#FFC983" intensity={kuat} distance={11} decay={1.5} position={p} />)}
  </>
);
