// LIDI kit — the figure: a flat ink-lined character that stands inside a 3D set.
// Every part is real geometry on its own depth, so a counter between the figure and the camera hides the legs, a
// hand that reaches forward really is in front of the table, and the thing it holds sits in the hand.
// The figure turns to the camera around its feet (yaw only). A second, invisible copy turned to the sun casts the
// shadow, so the shadow on the floor is always a whole silhouette, never a sliver.
// Units are metres; the figure is ~1.7 m. Everything is a pure function of the props.

import React, { createContext, useContext } from "react";
import { BufferGeometry, CircleGeometry, Color, DoubleSide, Float32BufferAttribute, Matrix4, type Material, type Mesh, MeshBasicMaterial, PlaneGeometry, Quaternion, Shape, ShapeGeometry, Vector2, Vector3 } from "three";
import { FX_LAYER } from "../../core/render/Post.tsx";
import { clamp, mix, remap } from "../../core/motion/easing.ts";

export type P2 = [number, number];
export type V3 = [number, number, number];
export const TINTA = "#1B1E3C";

// ---- flat colour, one material per colour ----------------------------------------------------------------------------------
const MATS = new Map<string, MeshBasicMaterial>();
export const cat = (hex: string) => {
  let m = MATS.get(hex);
  if (!m) { m = new MeshBasicMaterial({ color: hex, side: DoubleSide }); MATS.set(hex, m); }
  return m;
};
const M_BAYANG = new MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: DoubleSide });

// ---- shapes ----------------------------------------------------------------------------------------------------------------
/** a filled polygon */
export const poli = (pts: P2[]) => new ShapeGeometry(new Shape(pts.map(([x, y]) => new Vector2(x, y))));
/** the same outline pushed out by `w` (the ink edge behind a fill) */
export const gemuk = (pts: P2[], w: number): P2[] => {
  const n = pts.length;
  let area = 0;
  for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; }
  const s = area > 0 ? 1 : -1;
  return pts.map((p, i) => {
    const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
    const l1 = Math.hypot(p[0] - a[0], p[1] - a[1]) || 1, l2 = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1;
    const n1: P2 = [(p[1] - a[1]) / l1, -(p[0] - a[0]) / l1], n2: P2 = [(b[1] - p[1]) / l2, -(b[0] - p[0]) / l2];
    let nx = n1[0] + n2[0], ny = n1[1] + n2[1];
    const l = Math.hypot(nx, ny) || 1;
    nx /= l; ny /= l;
    const k = w / Math.max(0.55, nx * n1[0] + ny * n1[1]);
    return [p[0] + s * nx * k, p[1] + s * ny * k] as P2;
  });
};
/** a rounded blob: a superellipse, a little wider at the top */
export const telur = (rx: number, ry: number, e = 2.7, lebarAtas = 0.07, n = 56): P2[] =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    const y = Math.sign(s) * Math.abs(s) ** (2 / e);
    return [rx * Math.sign(c) * Math.abs(c) ** (2 / e) * (1 + lebarAtas * y), ry * y] as P2;
  });
/** a polygon with its corners rounded by `r` */
export const bulat = (pts: P2[], r: number, seg = 6): P2[] => {
  const out: P2[] = [], n = pts.length;
  for (let i = 0; i < n; i++) {
    const p = pts[i], a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
    const la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]);
    const ra = Math.min(r, la / 2), rb = Math.min(r, lb / 2);
    const p0: P2 = [p[0] + ((a[0] - p[0]) / la) * ra, p[1] + ((a[1] - p[1]) / la) * ra], p1: P2 = [p[0] + ((b[0] - p[0]) / lb) * rb, p[1] + ((b[1] - p[1]) / lb) * rb];
    for (let k = 0; k <= seg; k++) {
      const u = k / seg, v = 1 - u;
      out.push([v * v * p0[0] + 2 * v * u * p[0] + u * u * p1[0], v * v * p0[1] + 2 * v * u * p[1] + u * u * p1[1]]);
    }
  }
  return out;
};
/** a line of width `w` through the points (brows, mouths, folds) */
export const pita = (pts: P2[], w: number) => {
  const pos: number[] = [], idx: number[] = [], n = pts.length;
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l;
    pos.push(pts[i][0] + (nx * w) / 2, pts[i][1] + (ny * w) / 2, 0, pts[i][0] - (nx * w) / 2, pts[i][1] - (ny * w) / 2, 0);
    if (i < n - 1) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  return g;
};
const busur = (r: number, a0: number, a1: number, n = 14): P2[] => Array.from({ length: n + 1 }, (_, i) => { const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180; return [Math.cos(a) * r, Math.sin(a) * r] as P2; });

export const G_BULAT = new CircleGeometry(1, 30);
const G_RUAS = new PlaneGeometry(1, 1).translate(0.5, 0, 0);

// ---- drawing parts ---------------------------------------------------------------------------------------------------------
const Bayang = createContext(false);
/** The light the figure stands in: every flat colour is multiplied by it (night, a lamp, a torch in the face). */
export const Rona = createContext<string | null>(null);
const REDUP = new Map<string, MeshBasicMaterial>();
const redup = (m: Material, rona: string) => {
  const key = `${m.uuid}|${rona}`;
  let r = REDUP.get(key);
  if (!r) { r = (m as MeshBasicMaterial).clone(); r.color.multiply(new Color(rona)); REDUP.set(key, r); }
  return r;
};
const keLapisFx = (m: Mesh | null) => { if (m) m.layers.set(FX_LAYER); };
/** One flat part. `muka` parts (face, details) are left out of the shadow copy. */
export const Bag: React.FC<{ g: BufferGeometry; m: Material; p?: V3; r?: number; s?: number | [number, number]; q?: Quaternion; muka?: boolean }> = ({ g, m, p = [0, 0, 0], r = 0, s = 1, q, muka }) => {
  const bayang = useContext(Bayang), rona = useContext(Rona);
  if (bayang && muka) return null;
  if (rona && !bayang) m = redup(m, rona);
  const scale: V3 = typeof s === "number" ? [s, s, 1] : [s[0], s[1], 1];
  const rot = q ? { quaternion: q } : { rotation: [0, 0, r] as V3 };
  return bayang
    ? <mesh ref={keLapisFx} geometry={g} material={M_BAYANG} position={p} scale={scale} castShadow {...rot} />
    : <mesh geometry={g} material={m} position={p} scale={scale} {...rot} />;
};
const _x = new Vector3(), _y = new Vector3(), _z = new Vector3(), _m = new Matrix4();
/** A straight limb segment from a to b (3D), flat towards +z, with round ends. */
export const Ruas: React.FC<{ a: V3; b: V3; w: number; m: Material; muka?: boolean }> = ({ a, b, w, m, muka }) => {
  _x.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const len = _x.length() || 1e-4;
  _x.divideScalar(len);
  _z.set(0, 0, 1).addScaledVector(_x, -_x.z);
  if (_z.lengthSq() < 1e-6) _z.set(0, 1, 0);
  _z.normalize();
  _y.crossVectors(_z, _x);
  const q = new Quaternion().setFromRotationMatrix(_m.makeBasis(_x, _y, _z));
  return (
    <>
      <Bag g={G_RUAS} m={m} p={a} q={q} s={[len, w]} muka={muka} />
      <Bag g={G_BULAT} m={m} p={a} s={w / 2} muka={muka} />
      <Bag g={G_BULAT} m={m} p={b} s={w / 2} muka={muka} />
    </>
  );
};
/** A filled outline with its ink edge: `z` is the ink, the fill sits 2 mm in front. */
export const Rupa2D: React.FC<{ isi: BufferGeometry; tepi: BufferGeometry; warna: string; tinta?: string; z?: number; p?: P2; r?: number; s?: number | [number, number]; muka?: boolean }> = ({ isi, tepi, warna, tinta = TINTA, z = 0, p = [0, 0], r, s, muka }) => (
  <>
    <Bag g={tepi} m={cat(tinta)} p={[p[0], p[1], z]} r={r} s={s} muka={muka} />
    <Bag g={isi} m={cat(warna)} p={[p[0], p[1], z + 0.002]} r={r} s={s} muka />
  </>
);
/** Build fill + ink geometry from one outline. */
export const bentuk = (pts: P2[], garis = 0.014) => ({ isi: poli(pts), tepi: poli(gemuk(pts, garis)) });

// ---- who it is -------------------------------------------------------------------------------------------------------------
export type Rupa = {
  kulit: string; baju: string;
  /** leg length; body [top width, bottom width, height]; head [half width, half height] */
  kaki: number; badan: V3; kepala: P2;
  rambut: "cepak" | "botak" | "hijab" | "belah";
  warnaRambut?: string; topi?: "peci" | "fedora" | "baret"; warnaTopi?: string; pita?: string; dasi?: string; jas?: boolean; kumis?: boolean; celemek?: string; rok?: string; kerah?: string; kantong?: boolean;
};
export const RUPA: Record<string, Rupa> = {
  bapak: { kulit: "#E9B98A", baju: "#B5552F", kaki: 0.66, badan: [0.3, 0.42, 0.5], kepala: [0.3, 0.26], rambut: "cepak", warnaRambut: "#2A2B45", topi: "peci", kumis: true, kerah: "#F3E7CF", kantong: true },
  ibu: { kulit: "#F2C79C", baju: "#2F9E8F", kaki: 0.6, badan: [0.3, 0.44, 0.5], kepala: [0.29, 0.25], rambut: "hijab", warnaRambut: "#F28C5B", celemek: "#FFF3D6", rok: "#1F6F66" },
  pemuda: { kulit: "#D9A273", baju: "#3F6FD8", kaki: 0.7, badan: [0.28, 0.38, 0.48], kepala: [0.29, 0.26], rambut: "belah", warnaRambut: "#23243B", kerah: "#FFFFFF" },
  // 1920s Europe
  lustig: { kulit: "#F3D2AE", baju: "#34466E", kaki: 0.7, badan: [0.3, 0.4, 0.5], kepala: [0.3, 0.26], rambut: "cepak", warnaRambut: "#3A2A22", topi: "fedora", warnaTopi: "#27304F", pita: "#D8A93B", kumis: true, kerah: "#FFFFFF", dasi: "#C8402F", jas: true },
  poisson: { kulit: "#F0C6A2", baju: "#7B5A3C", kaki: 0.6, badan: [0.36, 0.56, 0.54], kepala: [0.31, 0.27], rambut: "botak", warnaRambut: "#6B4A32", kumis: true, kerah: "#FFF6E2", dasi: "#3F7A5C", jas: true },
  saudagar1: { kulit: "#EBC09A", baju: "#4E6B4A", kaki: 0.64, badan: [0.3, 0.44, 0.5], kepala: [0.29, 0.26], rambut: "belah", warnaRambut: "#2B2B33", kerah: "#FFFFFF", jas: true, topi: "baret", warnaTopi: "#8A3B34" },
  saudagar2: { kulit: "#F4D3B4", baju: "#6A6F80", kaki: 0.7, badan: [0.28, 0.38, 0.5], kepala: [0.28, 0.27], rambut: "cepak", warnaRambut: "#B8B2A8", kumis: true, kerah: "#FFFFFF", dasi: "#2C2F45", jas: true },
  saudagar3: { kulit: "#DDAA80", baju: "#8C3F3A", kaki: 0.62, badan: [0.32, 0.48, 0.5], kepala: [0.3, 0.25], rambut: "botak", kerah: "#FFF6E2", jas: true, topi: "fedora", warnaTopi: "#5A4632", pita: "#2B2B33" },
  anak: { kulit: "#EDBE92", baju: "#F2B632", kaki: 0.46, badan: [0.26, 0.34, 0.38], kepala: [0.28, 0.25], rambut: "cepak", warnaRambut: "#23243B" },
};

type Bentuk = ReturnType<typeof bentuk>;
type Cetak = {
  badan: Bentuk; kepala: Bentuk; rok?: Bentuk; celemek?: Bentuk; kantong?: BufferGeometry; kerah?: BufferGeometry;
  topi2?: Bentuk[]; dasi?: BufferGeometry; jas?: BufferGeometry[];
  rambut?: BufferGeometry; poni?: BufferGeometry; hijab?: { luar: Bentuk; jurai: Bentuk; wajah: Bentuk }; peci?: Bentuk; peciGaris?: BufferGeometry;
};
const CETAK = new Map<string, Cetak>();
const cetak = (R: Rupa): Cetak => {
  const key = JSON.stringify(R);
  const had = CETAK.get(key);
  if (had) return had;
  const [aw, bw, H] = R.badan, [rx, ry] = R.kepala;
  const kepalaPts = telur(rx, ry);
  const c: Cetak = {
    badan: bentuk(bulat([[-bw / 2, -0.04], [bw / 2, -0.04], [aw / 2, H], [-aw / 2, H]], 0.1)),
    kepala: bentuk(kepalaPts, 0.016),
  };
  if (R.rok) c.rok = bentuk(bulat([[-bw / 2 - 0.07, -0.3], [bw / 2 + 0.07, -0.3], [bw / 2 - 0.01, 0.06], [-bw / 2 + 0.01, 0.06]], 0.035));
  if (R.celemek) c.celemek = bentuk(bulat([[-bw * 0.3, -0.2], [bw * 0.3, -0.2], [aw * 0.3, H * 0.62], [-aw * 0.3, H * 0.62]], 0.035), 0.009);
  if (R.kantong) c.kantong = pita([[0.03, H * 0.56], [0.03, H * 0.42], [0.11, H * 0.42], [0.11, H * 0.56]], 0.008);
  if (R.kerah) c.kerah = poli([[-0.075, H + 0.004], [0.095, H + 0.004], [0.012, H - 0.1]]);
  if (R.rambut === "cepak" || R.rambut === "belah") {
    const dalam = telur(rx * 0.985, ry * 0.985);
    const batas = (x: number) => (R.rambut === "cepak" ? ry * (0.26 + 0.2 * (x / rx)) : ry * (0.36 + 0.26 * (x / rx)));
    const atas = dalam.filter(([x, y]) => y >= batas(x));
    c.rambut = poli(atas);
    // the fringe: the hairline drawn in ink
    const xs = atas.map((p) => p[0]), x0 = Math.min(...xs), x1 = Math.max(...xs);
    c.poni = pita(Array.from({ length: 9 }, (_, i) => { const x = mix(x0, x1, i / 8); return [x, batas(x) + (R.rambut === "belah" ? 0.012 * Math.sin(i * 2.1) : 0)] as P2; }), 0.012);
  }
  if (R.rambut === "hijab") {
    c.hijab = {
      luar: bentuk(telur(rx * 1.1, ry * 1.13, 2.5, 0.03).map(([x, y]) => [x - 0.012, y + 0.012] as P2), 0.016),
      jurai: bentuk(bulat([[-rx * 0.86, -ry - 0.2], [rx * 0.8, -ry - 0.2], [rx * 0.98, -ry * 0.1], [-rx * 1.02, -ry * 0.1]], 0.09), 0.016),
      wajah: bentuk(telur(rx * 0.76, ry * 0.76, 2.5, 0.05), 0.011),
    };
  }
  if (R.topi === "peci") {
    c.peci = bentuk(bulat([[-rx * 0.62, ry * 0.62], [rx * 0.68, ry * 0.74], [rx * 0.62, ry + 0.085], [-rx * 0.54, ry + 0.065]], 0.03));
    c.peciGaris = pita([[-rx * 0.55, ry * 0.78], [0, ry * 0.85], [rx * 0.62, ry * 0.9]], 0.01);
  }
  if (R.topi === "fedora") {
    c.topi2 = [
      bentuk(bulat([[-rx * 1.08, ry * 0.62], [rx * 1.2, ry * 0.76], [rx * 1.2, ry * 0.9], [-rx * 1.08, ry * 0.78]], 0.03)),
      bentuk(bulat([[-rx * 0.62, ry * 0.7], [rx * 0.7, ry * 0.8], [rx * 0.56, ry + 0.2], [-rx * 0.48, ry + 0.18]], 0.06)),
    ];
  }
  if (R.topi === "baret") c.topi2 = [bentuk(telur(rx * 0.86, 0.09, 2.2, 0).map(([x, y]) => [x - 0.04, y + ry * 0.9] as P2))];
  if (R.dasi) c.dasi = poli([[-0.012, H - 0.03], [0.036, H - 0.03], [0.05, H - 0.2], [0.012, H - 0.27], [-0.026, H - 0.2]]);
  if (R.jas) c.jas = [pita([[-0.1, H - 0.01], [0.012, H - 0.24], [0.012, 0.0]], 0.011), pita([[0.12, H - 0.01], [0.03, H - 0.22]], 0.011)];
  CETAK.set(key, c);
  return c;
};

// ---- pose ------------------------------------------------------------------------------------------------------------------
/** Hands are relative to their own shoulder: x forward (the way the figure faces), y up, z towards the camera. */
export type Pose = {
  dpn: V3; blk: V3;
  /** elbow bend of [dpn, blk]: -1 back/outward, +1 the other way */
  siku: P2;
  /** lean forward (rad), hip drop, jump */
  condong: number; turun: number; lompat: number;
  /** head: dx, dy, tilt (rad) */
  kepala: V3;
  /** feet: [dpn dx, dpn lift, blk dx, blk lift] */
  kaki: [number, number, number, number];
};
const pose = (p: Partial<Pose>): Pose => ({ dpn: [0.05, -0.45, 0], blk: [-0.05, -0.45, 0], siku: [-1, -1], condong: 0, turun: 0, lompat: 0, kepala: [0, 0, 0], kaki: [0, 0, 0, 0], ...p });
export const POSE = {
  diri: pose({}),
  pinggang: pose({ dpn: [0.1, -0.35, 0], blk: [-0.1, -0.35, 0], siku: [1, -1] }),
  lambai: pose({ dpn: [0.24, 0.3, 0], kepala: [0.01, 0.01, -0.06] }),
  tunjuk: pose({ dpn: [0.46, 0.04, 0.02], condong: 0.05 }),
  sodor: pose({ dpn: [0.4, -0.14, 0.04], condong: 0.06 }),
  angkat: pose({ dpn: [0.2, 0.42, 0], blk: [-0.2, 0.42, 0], siku: [-1, 1], lompat: 0.05 }),
  kaget: pose({ dpn: [0.27, 0.1, 0], blk: [-0.27, 0.1, 0], siku: [-1, 1], lompat: 0.07, condong: -0.07, kepala: [0, 0.02, 0] }),
  pikir: pose({ dpn: [0.0, 0.13, 0.01], siku: [1, -1], blk: [0.16, -0.2, 0], kepala: [0.01, 0, 0.08] }),
  lipat: pose({ dpn: [-0.16, -0.19, 0.01], blk: [0.16, -0.22, 0], siku: [1, -1], condong: -0.03 }),
  angkatGelas: pose({ dpn: [0.2, 0.1, 0.02], blk: [-0.07, -0.4, 0], condong: -0.04, kepala: [0, 0.005, -0.05] }),
  minum: pose({ dpn: [0.06, 0.2, 0.02], siku: [1, -1], condong: -0.08, kepala: [-0.01, 0.01, -0.16] }),
  dadah: pose({ dpn: [0.2, 0.1, 0.02], blk: [-0.24, 0.26, 0], siku: [-1, 1], condong: -0.05, kepala: [0, 0.005, -0.06] }),
  tunjukkan: pose({ dpn: [0.3, 0.08, 0.03], blk: [-0.1, -0.34, 0], siku: [-1, -1], condong: 0.04, kepala: [0.01, 0, 0.05] }),
  duduk: pose({ turun: 0.1, dpn: [0.14, -0.3, 0.01], blk: [0.12, -0.32, 0], kaki: [0.24, 0, 0.16, 0] }),
  tidur: pose({ turun: 0.1, condong: -0.1, dpn: [0.13, -0.31, 0.01], blk: [0.1, -0.33, 0], kaki: [0.27, 0, 0.19, 0], kepala: [-0.03, -0.035, -0.34] }),
  hormat: pose({ dpn: [0.04, 0.27, 0.01], siku: [-1, -1], condong: -0.04, kepala: [0, 0.005, 0] }),
  ayun: pose({ dpn: [0.1, 0.3, 0.02], siku: [-1, -1], condong: -0.03 }),
  senter: pose({ dpn: [0.36, -0.06, 0.03], blk: [-0.1, -0.35, 0], siku: [-1, -1], condong: 0.05 }),
  lemas: pose({ dpn: [0.02, -0.47, 0], blk: [-0.02, -0.47, 0], condong: 0.14, turun: 0.03, kepala: [0.03, -0.03, 0.12] }),
} satisfies Record<string, Pose>;

/** blend two poses / two faces (plain numbers and number lists) */
export const campur = <T,>(a: T, b: T, k: number): T => {
  const o: Record<string, unknown> = {};
  for (const key in a) {
    const x = a[key], y = b[key];
    o[key] = Array.isArray(x) ? x.map((v: number, i: number) => mix(v, (y as unknown as number[])[i], k)) : mix(x as unknown as number, y as unknown as number, k);
  }
  return o as T;
};
/** a snap with a small overshoot: the cartoon way into a pose */
export const pegas = (k: number) => { const x = clamp(k) - 1, c = 1.9; return 1 + (c + 1) * x * x * x + c * x * x; };
const halus = (k: number) => { const x = clamp(k); return 1 - (1 - x) ** 3; };
/** Keys in order: [second, pose-or-face, seconds to get there]. The first key is where it starts. */
export const urut = <T,>(t: number, keys: [number, T, number?][], f: (k: number) => number = pegas): T => {
  let cur = keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [at, v, d = 0.32] = keys[i];
    if (t <= at) break;
    cur = campur(cur, v, f(remap(t, at, at + d)));
  }
  return cur;
};
export const urutRaut = (t: number, keys: [number, Raut, number?][]) => urut(t, keys.map(([a, v, d]) => [a, v, d ?? 0.16] as [number, Raut, number]), halus);
/** never still: breath, a slow sway, a hand that drifts */
export const hidup = (p: Pose, t: number, benih = 0): Pose => {
  const a = Math.sin(t * 2.1 + benih * 1.7), b = Math.sin(t * 1.27 + benih * 2.9);
  return { ...p, kepala: [p.kepala[0] + 0.004 * b, p.kepala[1] + 0.006 * a, p.kepala[2] + 0.018 * b], dpn: [p.dpn[0] + 0.006 * b, p.dpn[1] + 0.005 * a, p.dpn[2]], blk: [p.blk[0] - 0.006 * b, p.blk[1] + 0.005 * a, p.blk[2]], turun: p.turun + 0.004 * (a + 1) };
};
/** walking: `jarak` = metres travelled so far, `k` = how much of the walk is left in the pose (1 walking … 0 standing) */
export const jalan = (jarak: number, k = 1): Pose => {
  const f = (jarak / 0.62) * Math.PI, s = Math.sin(f), c = Math.cos(f);
  return pose({
    kaki: [0.17 * s * k, Math.max(0, c) * 0.09 * k, -0.17 * s * k, Math.max(0, -c) * 0.09 * k],
    dpn: [0.05 - 0.16 * s * k, -0.44, 0], blk: [-0.05 + 0.16 * s * k, -0.44, 0],
    lompat: 0.022 * Math.abs(c) * k, condong: 0.07 * k,
  });
};

// ---- face ------------------------------------------------------------------------------------------------------------------
export type Raut = {
  /** eye opening 0…1.3; `lengkung` > .5 draws ^ ^, `silang` > .5 draws > < */
  mata: number; lengkung: number; silang: number;
  /** brows: tilt (+ angry, − worried) and lift */
  alis: number; alisY: number;
  /** mouth: curve −1 (frown) … 1 (smile), opening 0…1 */
  mulut: number; buka: number;
  pipi: number; keringat: number; urat: number;
  /** where the eyes look, −1…1 */
  lirik: P2;
};
const raut = (r: Partial<Raut>): Raut => ({ mata: 1, lengkung: 0, silang: 0, alis: 0, alisY: 0, mulut: 0.3, buka: 0, pipi: 0, keringat: 0, urat: 0, lirik: [0, 0], ...r });
export const RAUT = {
  netral: raut({}),
  senang: raut({ lengkung: 1, mulut: 1, buka: 0.35, pipi: 1, alisY: 0.5 }),
  ramah: raut({ mulut: 0.8, pipi: 0.6, alisY: 0.3 }),
  kaget: raut({ mata: 1.3, alisY: 1, mulut: 0, buka: 0.8 }),
  kesal: raut({ mata: 0.72, alis: 1, alisY: -0.5, mulut: -0.9, urat: 1 }),
  datar: raut({ mata: 0.5, alis: 0.25, alisY: -0.4, mulut: -0.35 }),
  cemas: raut({ alis: -1, alisY: 0.4, mulut: -0.5, keringat: 1 }),
  licik: raut({ mata: 0.55, alis: 0.55, alisY: 0.2, mulut: 0.9, pipi: 0.5, lirik: [0.6, 0] }),
  sedih: raut({ mata: 0.8, alis: -1, alisY: 0.2, mulut: -1 }),
  tidur: raut({ mata: 0.07, alisY: 0.3, mulut: 0, buka: 0.3, pipi: 0.7 }),
  yakin: raut({ mata: 0.9, alis: 0.5, alisY: 0.4, mulut: 1, pipi: 0.4 }),
  perih: raut({ silang: 1, alis: -0.6, mulut: -0.6, buka: 0.3 }),
} satisfies Record<string, Raut>;

const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/** Mouth opening while a line is spoken (a…b seconds), stepped at 12 a second like drawn animation.
 *  With a recording, feed its loudness instead: bicara = envelope[Math.floor(t * 12)]. */
export const ngomong = (t: number, a: number, b: number, benih = 0) => {
  if (t < a || t > b) return 0;
  const i = Math.floor(t * 12);
  return i % 4 === 3 ? 0.08 : 0.3 + 0.7 * hash(i + benih * 31);
};
const kedip = (t: number, benih: number) => (((t + benih * 1.37) % 3.4) < 0.11 ? 0.08 : 1);

const G_MATA_LENGKUNG = pita(busur(0.036, 20, 160), 0.014);
const G_ALIS = pita([[-0.042, -0.004], [0, 0.006], [0.042, -0.004]], 0.014);
const LENGKUNG_MULUT = [-1, -0.66, -0.33, 0, 0.33, 0.66, 1];
const G_MULUT = LENGKUNG_MULUT.map((c) => pita(Array.from({ length: 11 }, (_, i) => { const u = i / 5 - 1; return [u * 0.058, -c * 0.03 * (1 - u * u)] as P2; }), 0.013));
const G_KUMIS = pita([[-0.075, -0.02], [-0.04, 0.008], [0, 0.002], [0.04, 0.008], [0.075, -0.02]], 0.026);
const G_HIDUNG = pita([[0, 0.014], [0.016, -0.012], [0.002, -0.015]], 0.009);
const TETES = bentuk(bulat([[0, 0.05], [0.026, -0.012], [0, -0.032], [-0.026, -0.012]], 0.02, 5), 0.008);

const Wajah: React.FC<{ R: Rupa; raut: Raut; t: number; benih: number; bicara: number; fs: number }> = ({ R, raut: e, t, benih, bicara, fs }) => {
  const [rx, ry] = R.kepala;
  const ink = cat(TINTA);
  const fx = rx * 0.2 * fs + e.lirik[0] * 0.012, fy = -ry * 0.02 + e.lirik[1] * 0.01;
  const buka = Math.max(e.buka, bicara);
  const open = e.mata * kedip(t, benih);
  const ex = rx * 0.3 * fs, ey = ry * 0.14;
  const mulutY = -ry * (R.kumis ? 0.5 : 0.42);
  const pipi = cat(R.kulit === "#F2C79C" ? "#F3A98F" : "#E9967A");
  const mulutG = G_MULUT[LENGKUNG_MULUT.reduce((best, c, i) => (Math.abs(c - e.mulut) < Math.abs(LENGKUNG_MULUT[best] - e.mulut) ? i : best), 0)];
  return (
    <group position={[fx, fy, 0.016]} scale={[fs, fs, 1]}>
      {[-1, 1].map((sd) => {
        const x = sd * ex + e.lirik[0] * 0.01, alisR = sd * e.alis * 0.42;
        return (
          <React.Fragment key={sd}>
            {e.silang > 0.5 ? (
              <>
                <Ruas a={[x - sd * 0.03, ey + 0.028, 0]} b={[x + sd * 0.02, ey, 0]} w={0.013} m={ink} muka />
                <Ruas a={[x - sd * 0.03, ey - 0.028, 0]} b={[x + sd * 0.02, ey, 0]} w={0.013} m={ink} muka />
              </>
            ) : e.lengkung > 0.5 ? <Bag g={G_MATA_LENGKUNG} m={ink} p={[x, ey - 0.02, 0]} muka /> : (
              <>
                <Bag g={G_BULAT} m={ink} p={[x, ey, 0]} s={[0.027, 0.043 * Math.max(0.08, open)]} muka />
                {open > 0.45 ? <Bag g={G_BULAT} m={cat("#FFFFFF")} p={[x + 0.008, ey + 0.016 * open, 0.001]} s={0.0095} muka /> : null}
              </>
            )}
            <Bag g={G_ALIS} m={ink} p={[x, ey + 0.068 + e.alisY * 0.018 - Math.abs(e.alis) * 0.012, 0]} r={alisR} muka />
            {e.pipi > 0.05 ? <Bag g={G_BULAT} m={pipi} p={[x + sd * 0.035, ey - 0.075, -0.001]} s={[0.04 * e.pipi, 0.024 * e.pipi]} muka /> : null}
          </React.Fragment>
        );
      })}
      <Bag g={G_HIDUNG} m={ink} p={[0.012, ey - 0.055, 0]} muka />
      {buka > 0.12 ? (
        <>
          <Bag g={G_BULAT} m={ink} p={[0, mulutY, 0]} s={[0.052 - 0.014 * buka + 0.008, 0.014 + 0.05 * buka + 0.008]} muka />
          <Bag g={G_BULAT} m={cat("#7A2233")} p={[0, mulutY, 0.001]} s={[0.052 - 0.014 * buka, 0.014 + 0.05 * buka]} muka />
          <Bag g={G_BULAT} m={cat("#F08A8A")} p={[0, mulutY - 0.03 * buka, 0.002]} s={[0.03, 0.02 * buka]} muka />
        </>
      ) : <Bag g={mulutG} m={ink} p={[0, mulutY, 0]} muka />}
      {R.kumis ? <Bag g={G_KUMIS} m={cat(R.warnaRambut ?? TINTA)} p={[0.004, -ry * 0.3, 0.003]} muka /> : null}
      {e.keringat > 0.05 ? <Rupa2D {...TETES} warna="#9BD8FF" z={0.004} p={[-rx * 0.62, ry * 0.42 - ((t * 0.22 + benih) % 0.1)]} s={e.keringat} muka /> : null}
      {e.urat > 0.05 ? [0, 1, 2, 3].map((i) => {
        const a = (i * Math.PI) / 2 + 0.5, c = Math.cos(a), s = Math.sin(a), px = -rx * 0.58, py = ry * 0.6, k = e.urat * (1 + 0.08 * Math.sin(t * 14));
        return <Ruas key={i} a={[px + c * 0.018 * k, py + s * 0.018 * k, 0.004]} b={[px + c * 0.05 * k, py + s * 0.05 * k, 0.004]} w={0.016} m={cat("#E5382B")} muka />;
      }) : null}
    </group>
  );
};

// ---- skeleton --------------------------------------------------------------------------------------------------------------
const LENGAN = 0.245, JANGKAU = LENGAN * 2 - 0.004;
const ik = (S: V3, T: V3, l1: number, l2: number, tanda: number) => {
  const dx = T[0] - S[0], dy = T[1] - S[1], d0 = Math.hypot(dx, dy);
  const d = clamp(d0, 0.03, l1 + l2 - 0.003), ux = d0 > 1e-6 ? dx / d0 : 0, uy = d0 > 1e-6 ? dy / d0 : -1;
  const A = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), base = Math.atan2(uy, ux) + tanda * A;
  return { e: [S[0] + Math.cos(base) * l1, S[1] + Math.sin(base) * l1, mix(S[2], T[2], 0.5)] as V3, h: [S[0] + ux * d, S[1] + uy * d, T[2]] as V3 };
};
export type Raih = { dpn?: [V3, number]; blk?: [V3, number] };
/** Work out the figure for this frame. The film reads `tangan` (world) to put a held thing exactly in the hand,
 *  and `kepala` (world) to anchor a speech bubble. */
export const hitung = (a: { rupa: Rupa; pos: V3; kam: V3; arah?: 1 | -1; pose: Pose; raih?: Raih; skala?: number }) => {
  const { rupa: R, pos, kam, pose: P } = a, arah = a.arah ?? 1, sk = a.skala ?? 1;
  const yaw = Math.atan2(kam[0] - pos[0], kam[2] - pos[2]), c = Math.cos(yaw), s = Math.sin(yaw);
  const keLokal = (w: V3): V3 => { const vx = (w[0] - pos[0]) / sk, vy = (w[1] - pos[1]) / sk, vz = (w[2] - pos[2]) / sk; return [arah * (vx * c - vz * s), vy, vx * s + vz * c]; };
  const keDunia = (l: V3): V3 => { const lx = arah * l[0] * sk, lz = l[2] * sk; return [pos[0] + lx * c + lz * s, pos[1] + l[1] * sk, pos[2] - lx * s + lz * c]; };
  const L = R.kaki, H = R.badan[2], ry = R.kepala[1], sx = R.badan[0] / 2 - 0.04, T = H - 0.07;
  const hip: P2 = [0, L - P.turun + P.lompat];
  const bahu0: P2 = [hip[0] + Math.sin(P.condong) * T, hip[1] + Math.cos(P.condong) * T];
  const sasaran = (sisi: "dpn" | "blk", bc: P2): { S: V3; T: V3 } => {
    const S: V3 = [bc[0] + (sisi === "dpn" ? sx : -sx), bc[1], 0.024];
    const rel = P[sisi];
    let tg: V3 = [S[0] + rel[0], S[1] + rel[1], 0.024 + rel[2]];
    const r = a.raih?.[sisi];
    if (r && r[1] > 0) { const w = keLokal(r[0]); tg = [mix(tg[0], w[0], r[1]), mix(tg[1], w[1], r[1]), mix(tg[2], w[2], r[1])]; }
    return { S, T: tg };
  };
  // a reach that is too far pulls the shoulders (and the head) with it
  let gx = 0, gy = 0;
  for (const sisi of ["dpn", "blk"] as const) {
    const { S, T: tg } = sasaran(sisi, bahu0), dx = tg[0] - S[0], dy = tg[1] - S[1], d = Math.hypot(dx, dy), lebih = d - JANGKAU;
    if (lebih > 0) { const k = Math.min(lebih + 0.01, 0.22) / d; gx += dx * k; gy += dy * k * 0.5; }
  }
  const bc: P2 = [bahu0[0] + gx, bahu0[1] + gy];
  const ax = bc[0] - hip[0], ay = bc[1] - hip[1], al = Math.hypot(ax, ay), ux = ax / al, uy = ay / al;
  const sudut = Math.atan2(ax, ay), regang = al / T;
  const D = sasaran("dpn", bc), B = sasaran("blk", bc);
  const lenganD = ik(D.S, D.T, LENGAN, LENGAN, P.siku[0]), lenganB = ik(B.S, B.T, LENGAN, LENGAN, P.siku[1]);
  const kepala: P2 = [hip[0] + ux * (al + 0.07 + ry - 0.075) + P.kepala[0], hip[1] + uy * (al + 0.07 + ry - 0.075) + P.kepala[1]];
  const paha = L / 2 + 0.004;
  const kakiD = ik([hip[0] + 0.055, hip[1], -0.006], [0.06 + P.kaki[0], P.kaki[1] + 0.02, -0.006], paha, paha, 1);
  const kakiB = ik([hip[0] - 0.055, hip[1], -0.008], [-0.06 + P.kaki[2], P.kaki[3] + 0.02, -0.008], paha, paha, 1);
  return {
    R, pos, yaw, arah, sk, hip, sudut, regang, bc, kepala, miring: -sudut * 0.35 + P.kepala[2],
    bahuD: D.S, bahuB: B.S, lenganD, lenganB, kakiD, kakiB,
    pinggulD: [hip[0] + 0.055, hip[1], -0.006] as V3, pinggulB: [hip[0] - 0.055, hip[1], -0.008] as V3,
    /** world positions */
    tangan: { dpn: keDunia(lenganD.h), blk: keDunia(lenganB.h) },
    kepalaDunia: keDunia([kepala[0], kepala[1], 0.02]),
    keDunia,
  };
};
export type Hitung = ReturnType<typeof hitung>;

// ---- the drawing -----------------------------------------------------------------------------------------------------------
const Wujud: React.FC<{ h: Hitung; raut: Raut; t: number; benih: number; bicara: number; pegang?: { dpn?: React.ReactNode; blk?: React.ReactNode } }> = ({ h, raut: e, t, benih, bicara, pegang }) => {
  const R = h.R, C = cetak(R), ink = cat(TINTA), [, , H] = R.badan, [rx, ry] = R.kepala;
  const kaki = (pinggul: V3, k: { e: V3; h: V3 }) => (
    <>
      <Ruas a={pinggul} b={k.e} w={0.046} m={ink} />
      <Ruas a={k.e} b={k.h} w={0.046} m={ink} />
      <Bag g={G_BULAT} m={ink} p={[k.h[0] + 0.035, k.h[1] - 0.004, k.h[2]]} s={[0.085, 0.04]} />
    </>
  );
  const lengan = (bahu: V3, l: { e: V3; h: V3 }, benda?: React.ReactNode) => (
    <>
      <Ruas a={bahu} b={l.e} w={0.042} m={ink} />
      <Ruas a={l.e} b={l.h} w={0.042} m={ink} />
      {benda ? <group position={[l.h[0], l.h[1], l.h[2] + 0.003]} scale={[h.arah, 1, 1]}>{benda}</group> : null}
      <Bag g={G_BULAT} m={ink} p={[l.h[0], l.h[1], l.h[2] + 0.008]} s={0.058} />
      <Bag g={G_BULAT} m={cat(R.kulit)} p={[l.h[0], l.h[1], l.h[2] + 0.01]} s={0.045} muka />
    </>
  );
  const fs = R.rambut === "hijab" ? 0.86 : 1;
  return (
    <>
      {kaki(h.pinggulB, h.kakiB)}
      {kaki(h.pinggulD, h.kakiD)}
      <group position={[h.hip[0], h.hip[1], 0]} rotation={[0, 0, -h.sudut]} scale={[1, h.regang, 1]}>
        {C.rok ? <Rupa2D {...C.rok} warna={R.rok!} z={-0.004} /> : null}
        <Rupa2D {...C.badan} warna={R.baju} z={0} />
        {C.kerah ? <Bag g={C.kerah} m={cat(R.kerah!)} p={[0, 0, 0.004]} muka /> : null}
        {C.kantong ? <Bag g={C.kantong} m={ink} p={[0, 0, 0.004]} muka /> : null}
        {C.dasi ? <Bag g={C.dasi} m={cat(R.dasi!)} p={[0, 0, 0.005]} muka /> : null}
        {C.jas ? C.jas.map((g, i) => <Bag key={i} g={g} m={ink} p={[0, 0, 0.006]} muka />) : null}
        {C.jas ? [0.2, 0.1].map((y) => <Bag key={y} g={G_BULAT} m={ink} p={[0.045, H * y + 0.02, 0.006]} s={0.011} muka />) : null}
        {C.celemek ? <Rupa2D {...C.celemek} warna={R.celemek!} z={0.004} muka /> : null}
      </group>
      <group position={[h.kepala[0], h.kepala[1], 0.01]} rotation={[0, 0, h.miring]}>
        {C.hijab ? (
          <>
            <Rupa2D {...C.hijab.jurai} warna={R.warnaRambut!} z={-0.004} />
            <Rupa2D {...C.hijab.luar} warna={R.warnaRambut!} z={0} />
            <Rupa2D {...C.hijab.wajah} warna={R.kulit} z={0.006} p={[rx * 0.1, -ry * 0.06]} muka />
          </>
        ) : (
          <>
            <Rupa2D {...C.kepala} warna={R.kulit} z={0} />
            {C.rambut ? <Bag g={C.rambut} m={cat(R.warnaRambut ?? TINTA)} p={[0, 0, 0.004]} muka /> : null}
            {C.poni ? <Bag g={C.poni} m={ink} p={[0, 0, 0.005]} muka /> : null}
          </>
        )}
        {C.peci ? <Rupa2D {...C.peci} warna="#25284A" z={0.008} /> : null}
        {C.topi2 ? C.topi2.map((b, i) => <Rupa2D key={i} {...b} warna={R.warnaTopi ?? "#27304F"} z={0.008 + i * 0.004} />) : null}
        {C.peciGaris ? <Bag g={C.peciGaris} m={cat(R.pita ?? "#4B4F86")} p={[0, R.topi === "fedora" ? 0 : 0.02, 0.024]} muka /> : null}
        <group position={R.rambut === "hijab" ? [rx * 0.1, -ry * 0.06, 0] : [0, 0, 0]}>
          <Wajah R={R} raut={e} t={t} benih={benih} bicara={bicara} fs={fs} />
        </group>
      </group>
      {lengan(h.bahuB, h.lenganB, pegang?.blk)}
      {lengan(h.bahuD, h.lenganD, pegang?.dpn)}
    </>
  );
};

/**
 * The figure. `h` comes from `hitung()`. `surya` is the sun's azimuth (rad, the same convention as a camera yaw):
 * give it and the figure casts a whole shadow whatever way it faces.
 */
export const Tokoh: React.FC<{
  h: Hitung; raut: Raut; t: number; benih?: number; bicara?: number; surya?: number;
  pegang?: { dpn?: React.ReactNode; blk?: React.ReactNode }; rona?: string;
}> = ({ h, raut: e, t, benih = 0, bicara = 0, surya, pegang, rona }) => (
  <Rona.Provider value={rona ?? null}>
    <group position={h.pos} rotation={[0, h.yaw, 0]} scale={[h.arah * h.sk, h.sk, h.sk]}>
      <Wujud h={h} raut={e} t={t} benih={benih} bicara={bicara} pegang={pegang} />
    </group>
    {surya !== undefined ? (
      <group position={h.pos} rotation={[0, surya, 0]} scale={[h.arah * h.sk, h.sk, h.sk]}>
        <Bayang.Provider value><Wujud h={h} raut={e} t={t} benih={benih} bicara={bicara} pegang={pegang} /></Bayang.Provider>
      </group>
    ) : null}
  </Rona.Provider>
);

/** A flat drawn thing (a glass, a banknote, a cloud) standing in the world, turned to the camera around its base. */
export const Papan: React.FC<{ pos: V3; kam: V3; skala?: number; surya?: number; rona?: string; children: React.ReactNode }> = ({ pos, kam, skala = 1, surya, rona, children }) => (
  <Rona.Provider value={rona ?? null}>
    <group position={pos} rotation={[0, Math.atan2(kam[0] - pos[0], kam[2] - pos[2]), 0]} scale={skala}>{children}</group>
    {surya !== undefined ? <group position={pos} rotation={[0, surya, 0]} scale={skala}><Bayang.Provider value>{children}</Bayang.Provider></group> : null}
  </Rona.Provider>
);
