// LIDI kit — the 2D layer and the camera: a hook title, word captions, speech balloons, chips, and one-shot-per-beat
// camera with a slow move inside each shot and a "kejut" (snap-in) for a punchline.
// Everything is a pure function of `t` on the 1080 × 1920 overlay of Stage3D.

import React, { useEffect, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";
import { ease, mix, remap } from "../../core/motion/easing.ts";
import type { Shot } from "../../core/render/Post.tsx";
import type { Cap } from "../../core/film/naskah.ts";
import { TINTA, pegas } from "./tokoh.tsx";

export { voice, type Cap, type Voice } from "../../core/film/naskah.ts";

export const HURUF = "LidiBaloo";
export const KUNING = "#FFD84A", MERAH = "#E5483A", KERTAS = "#FFF8E8";
let siap: Promise<void> | null = null;
const muat = () => {
  if (siap) return siap;
  if (typeof document === "undefined") return (siap = Promise.resolve());
  const f = new FontFace(HURUF, `url(${staticFile("fonts/Baloo2-Var.woff2")}) format("woff2")`, { weight: "400 800" });
  siap = f.load().then(() => { (document.fonts as unknown as { add(f: FontFace): void }).add(f); });
  return siap;
};
/** True once the face is in; mount the 3D scene only then (signs are painted with it). */
export const useHuruf = () => {
  const [handle] = useState(() => delayRender("lidi font"));
  const [ready, setReady] = useState(false);
  useEffect(() => { const done = () => { setReady(true); continueRender(handle); }; muat().then(done, done); }, [handle]);
  return ready;
};

// ---- camera ----------------------------------------------------------------------------------------------------------------
/** tx ty tz az el dist fov (az 0 = the camera stands on the +z side of the target, 90 = on the +x side). */
export type Cam = [number, number, number, number, number, number, number];
/** `kejut` = seconds: the move from `dari` to `ke` snaps in that fast, then only creeps. */
export type Bidik = { a: number; dari: Cam; ke?: Cam; kejut?: number; buram?: number };
const D = Math.PI / 180;
export const kamera = (list: Bidik[], end: number) => {
  const s = list.map((x) => ({ ...x, a: Math.round(x.a * 30) / 30 })).sort((x, y) => x.a - y.a);
  const index = (t: number) => { let i = 0; while (i < s.length - 1 && t >= s[i + 1].a) i++; return i; };
  return {
    cuts: s.slice(1).map((x) => x.a),
    index,
    at: (t: number): Shot => {
      const i = index(t), b = s[i], b1 = i + 1 < s.length ? s[i + 1].a : end, u = remap(t, b.a, b1);
      const k = b.kejut ? 0.9 * pegas(remap(t, b.a, b.a + b.kejut)) + 0.1 * u : 0.5 * ease.inOut(u) + 0.5 * u;
      const [tx, ty, tz, az, el, dist, fov] = b.dari.map((x, c) => mix(x, (b.ke ?? b.dari)[c], k));
      // a hand-held breath: a few millimetres, slow
      const hx = 0.012 * Math.sin(t * 0.9 + i * 2.1), hy = 0.009 * Math.sin(t * 1.17 + i);
      const blur = b.buram ?? 1;
      return {
        pos: [tx + dist * Math.cos(el * D) * Math.sin(az * D) + hx, ty + dist * Math.sin(el * D) + hy, tz + dist * Math.cos(el * D) * Math.cos(az * D)],
        target: [tx, ty, tz], fov, focus: dist, aperture: 0.00022 * blur, maxBlur: 0.0035 * blur, exposure: 1.0,
      };
    },
  };
};

/**
 * The camera: one continuous take per set, written as beats. Rules it follows:
 *   - it never stands still and never jumps: every beat is ONE slow move (a dolly, a crane, an orbit) from `cam` to
 *     `ke`, as long as the beat itself; positions and aim points are joined by a smooth curve, so the path bends
 *     through the set and things near the lens slide past
 *   - getting to the next subject takes `pindah` seconds (~23 frames), slow in, slow out
 *   - open a take low and close (the hook) or far and high, and let the move reveal the subject whole
 *   - `kejut` = a snap-in for a punchline, once every 10–15 seconds at most
 *   - `potong` starts a new take: a whip pan out of one set and into the next, never a white flash
 */
export type Kunci = {
  a: number; cam: Cam;
  /** where this beat's move ends (default: a slow push in with a few degrees of orbit) */
  ke?: Cam;
  /** seconds to travel here from the beat before (0.7; a snap-in: 0.3) */
  pindah?: number; kejut?: boolean; potong?: boolean; buram?: number;
};
type XYZ = [number, number, number];
type Titik = { t: number; p: XYZ; tg: XYZ; fov: number; jalan: boolean };
const keXYZ = ([tx, ty, tz, az, el, dist, fov]: Cam) => ({
  p: [tx + dist * Math.cos(el * D) * Math.sin(az * D), Math.max(0.3, ty + dist * Math.sin(el * D)), tz + dist * Math.cos(el * D) * Math.cos(az * D)] as XYZ,
  tg: [tx, ty, tz] as XYZ, fov,
});
export const alur = (list: Kunci[], end: number) => {
  const s = list.map((x) => ({ ...x, a: Math.round(x.a * 30) / 30 })).sort((x, y) => x.a - y.a);
  const index = (t: number) => { let i = 0; while (i < s.length - 1 && t >= s[i + 1].a) i++; return i; };
  const potong = s.filter((k, i) => i > 0 && k.potong).map((k) => k.a);
  // every beat becomes two points (where its move starts, where it ends); a take is the list of its points
  const takes: Titik[][] = [];
  s.forEach((k, i) => {
    const baru = i === 0 || !!k.potong, nx = s[i + 1], akhirTake = !nx || !!nx.potong;
    const pindah = k.pindah ?? (k.kejut ? 0.3 : 0.7);
    const mulai = baru ? k.a : k.a - 0.15 + pindah;
    const selesai = akhirTake ? (nx ? nx.a : end) : Math.max(mulai + 0.2, nx.a - 0.15);
    const ke: Cam = k.ke ?? [k.cam[0], k.cam[1], k.cam[2], k.cam[3] + (i % 2 ? -6 : 6), k.cam[4], k.cam[5] * 0.86, k.cam[6]];
    if (baru) takes.push([]);
    takes[takes.length - 1].push({ t: mulai, ...keXYZ(k.cam), jalan: true }, { t: selesai, ...keXYZ(ke), jalan: false });
  });
  // a smooth curve through the points (a cardinal spline, tangents kept short so it never loops)
  const TEGANG = 0.28;
  const lengkung = (a: XYZ, b: XYZ, c: XYZ, d: XYZ, k: number): XYZ => {
    const k2 = k * k, k3 = k2 * k, h1 = 2 * k3 - 3 * k2 + 1, h2 = k3 - 2 * k2 + k, h3 = -2 * k3 + 3 * k2, h4 = k3 - k2;
    // a tangent is never longer than the stretch it belongs to: a short, slow move next to a long travel must not be
    // flung off its line by its neighbour
    const tali = Math.hypot(c[0] - b[0], c[1] - b[1], c[2] - b[2]);
    const singgung = (u: XYZ, v: XYZ): XYZ => { const m: XYZ = [TEGANG * (v[0] - u[0]), TEGANG * (v[1] - u[1]), TEGANG * (v[2] - u[2])], l = Math.hypot(m[0], m[1], m[2]); const k = l > tali ? tali / (l || 1) : 1; return [m[0] * k, m[1] * k, m[2] * k]; };
    const m1 = singgung(a, c), m2 = singgung(b, d);
    return [0, 1, 2].map((n) => h1 * b[n] + h2 * m1[n] + h3 * c[n] + h4 * m2[n]) as XYZ;
  };
  const takeDi = (t: number) => { let n = 0; potong.forEach((x) => { if (t >= x) n++; }); return takes[n]; };
  return {
    cuts: potong,
    /** when the camera travels to a new subject inside a take (for a soft whoosh) */
    gerak: takes.flatMap((tk) => tk.filter((x, n) => n > 0 && x.jalan).map((x) => x.t - 0.3)),
    index,
    at: (t: number): Shot => {
      const tk = takeDi(t);
      let n = 0;
      while (n < tk.length - 2 && t >= tk[n + 1].t) n++;
      const A = tk[n], B = tk[n + 1], u = remap(t, A.t, B.t);
      // travelling to a subject: slow in, slow out. Inside a beat: a steady move that only eases a little at its ends.
      const k = B.jalan ? ease.smoother(u) : 0.55 * u + 0.45 * (u * u * (3 - 2 * u));
      const g = (m: number) => tk[Math.min(tk.length - 1, Math.max(0, m))];
      const p = lengkung(g(n - 1).p, A.p, B.p, g(n + 2).p, k), tg0 = lengkung(g(n - 1).tg, A.tg, B.tg, g(n + 2).tg, B.jalan ? ease.smoother(Math.min(1, u / 0.75)) : k);
      p[1] = Math.max(0.3, p[1]);
      // between takes: a whip pan out of one set and into the next
      let putar = 0;
      potong.forEach((x, m) => {
        const arah = m % 2 ? -1 : 1;
        if (t >= x - 0.32 && t < x) putar += arah * 1.3 * remap(t, x - 0.32, x) ** 3;
        else if (t >= x && t < x + 0.42) putar -= arah * 1.3 * (1 - remap(t, x, x + 0.42)) ** 3;
      });
      const jarak = Math.hypot(tg0[0] - p[0], tg0[1] - p[1], tg0[2] - p[2]);
      // a hand-held breath, in proportion to how far the subject is
      const gy = 0.011 * jarak;
      const pos: XYZ = [p[0] + gy * (Math.sin(t * 0.83) + 0.4 * Math.sin(t * 2.1 + 1)), p[1] + gy * 0.7 * (Math.sin(t * 1.07 + 2) + 0.4 * Math.sin(t * 2.6)), p[2] + gy * 0.6 * Math.sin(t * 0.71 + 4)];
      let tg = tg0;
      if (putar !== 0) { const vx = tg[0] - pos[0], vz = tg[2] - pos[2], co = Math.cos(putar), si = Math.sin(putar); tg = [pos[0] + vx * co + vz * si, tg[1], pos[2] - vx * si + vz * co]; }
      const blur = s[index(t)].buram ?? 1;
      return { pos, target: tg, fov: mix(A.fov, B.fov, k), roll: putar * 0.04, focus: jarak, aperture: 0.00022 * blur, maxBlur: 0.0035 * blur, exposure: 1.0 };
    },
    /** kept for films that still dip between takes; the whip pan needs none */
    celup: (_t: number) => 0,
  };
};

// ---- overlay ---------------------------------------------------------------------------------------------------------------
export type Pt = [number, number];
export type Lay = { w: number; h: number; wide: boolean };
export const win = (t: number, a: number, b: number, f = 0.2) => Math.min(ease.out(remap(t, a, a + f)), 1 - ease.in(remap(t, b - f, b)));
const tepi = (px: number): React.CSSProperties => ({ WebkitTextStroke: `${px}px ${TINTA}`, paintOrder: "stroke fill" });

export const Skin: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ position: "absolute", inset: 0, fontFamily: HURUF, color: "#fff" }}>{children}</div>
);

/** The hook: `*kata*` is set on the yellow slab. Each line pops in one after the other. */
export const Judul: React.FC<{ baris: string[]; t: number; a: number; b: number; lay: Lay }> = ({ baris, t, a, b, lay }) => {
  const keluar = 1 - ease.in(remap(t, b - 0.22, b));
  if (t < a || keluar <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: lay.wide ? 70 : 210, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, opacity: keluar, transform: `translateY(${-40 * (1 - keluar)}px)` }}>
      {baris.map((line, i) => {
        const k = pegas(remap(t, a + i * 0.13, a + i * 0.13 + 0.3)), on = t >= a + i * 0.13;
        return (
          <div key={i} style={{ fontWeight: 800, fontSize: line.includes("*") ? 118 : 78, lineHeight: 1.04, letterSpacing: -1, opacity: on ? 1 : 0, transform: `scale(${0.6 + 0.4 * k}) rotate(${i % 2 ? 1.5 : -2}deg)`, textAlign: "center" }}>
            {line.split(/(\*[^*]+\*)/).filter(Boolean).map((s, j) => s.startsWith("*")
              ? <span key={j} style={{ display: "inline-block", background: KUNING, color: TINTA, padding: "0 26px 0", borderRadius: 22, border: `8px solid ${TINTA}`, boxShadow: `0 10px 0 ${TINTA}` }}>{s.slice(1, -1)}</span>
              : <span key={j} style={tepi(16)}>{s}</span>)}
          </div>
        );
      })}
    </div>
  );
};

/** Word captions: one short chunk at a time, the spoken word in yellow and a size up. */
export const Teks: React.FC<{ caps: Cap[]; t: number; lay: Lay; kunci?: string[] }> = ({ caps, t, lay, kunci = [] }) => {
  const cap = caps.find((c) => t >= c.a - 0.04 && t < c.b + 0.1) as (Cap & { at?: number[] }) | undefined;
  if (!cap) return null;
  const words = cap.text.split(" ");
  const masuk = pegas(remap(t, cap.a - 0.04, cap.a + 0.16));
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: lay.wide ? 840 : 1300, display: "flex", justifyContent: "center", transform: `scale(${0.8 + 0.2 * masuk})` }}>
      <div style={{ fontWeight: 800, fontSize: 84, lineHeight: 1.1, textAlign: "center" }}>
        {words.map((wd, i) => {
          const s = cap.at?.[i] ?? cap.a, e = cap.at?.[i + 1] ?? cap.b + 0.1, on = t >= s && t < e;
          const penting = kunci.some((k) => wd.toLowerCase().replace(/[^a-z0-9]/g, "") === k);
          return (
            <span key={i} style={{ display: "inline-block", margin: "0 17px", color: on ? KUNING : penting ? "#FFB38A" : "#fff", transform: `translateY(${on ? -6 : 0}px) scale(${on ? 1.08 + 0.08 * (1 - remap(t, s, s + 0.12)) : 1})`, ...tepi(15), textShadow: `0 8px 0 ${TINTA}` }}>{wd}</span>
          );
        })}
      </div>
    </div>
  );
};

/** A speech balloon whose tail points at `ke` (a projected point, e.g. the speaker's head). */
export const Balon: React.FC<{ teks: string; ke: Pt; di: Pt; t: number; a: number; b: number }> = ({ teks, ke, di, t, a, b }) => {
  const o = win(t, a, b, 0.14);
  if (o <= 0.01) return null;
  const k = pegas(remap(t, a, a + 0.26));
  const dx = ke[0] - di[0], dy = ke[1] - di[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, n = Math.min(l * 0.55, 120);
  const ekor = `${di[0] - uy * 30},${di[1] + ux * 30} ${di[0] + uy * 30},${di[1] - ux * 30} ${di[0] + ux * (n + 60)},${di[1] + uy * (n + 60)}`;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o, transform: `scale(${0.7 + 0.3 * k})`, transformOrigin: `${ke[0]}px ${ke[1]}px` }}>
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <polygon points={ekor} fill={KERTAS} stroke={TINTA} strokeWidth={9} strokeLinejoin="round" />
      </svg>
      <div style={{ position: "absolute", left: di[0], top: di[1], transform: "translate(-50%,-50%) rotate(-2deg)", background: KERTAS, color: TINTA, border: `8px solid ${TINTA}`, borderRadius: 36, padding: "8px 34px 4px", fontWeight: 800, fontSize: 62, whiteSpace: "nowrap", boxShadow: `0 9px 0 ${TINTA}` }}>{teks}</div>
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <polygon points={`${di[0] - uy * 24},${di[1] + ux * 24} ${di[0] + uy * 24},${di[1] - ux * 24} ${di[0] + ux * 52},${di[1] + uy * 52}`} fill={KERTAS} />
      </svg>
      <div style={{ position: "absolute", left: di[0], top: di[1], transform: "translate(-50%,-50%) rotate(-2deg)", color: TINTA, padding: "8px 34px 4px", fontWeight: 800, fontSize: 62, whiteSpace: "nowrap" }}>{teks}</div>
    </div>
  );
};

/** A fact chip that pops beside something. */
export const Chip: React.FC<{ teks: string; di: Pt; t: number; a: number; b: number; warna?: string; putar?: number }> = ({ teks, di, t, a, b, warna = KUNING, putar = 4 }) => {
  const o = win(t, a, b, 0.14);
  if (o <= 0.01) return null;
  const k = pegas(remap(t, a, a + 0.28));
  return (
    <div style={{ position: "absolute", left: di[0], top: di[1], opacity: o, transform: `translate(-50%,-50%) scale(${0.5 + 0.5 * k}) rotate(${putar}deg)`, background: warna, color: TINTA, border: `8px solid ${TINTA}`, borderRadius: 20, padding: "2px 28px 0", fontWeight: 800, fontSize: 66, whiteSpace: "nowrap", boxShadow: `0 9px 0 ${TINTA}` }}>{teks}</div>
  );
};

/** Radial focus lines for a snap-in. */
export const GarisFokus: React.FC<{ o: number; t: number; lay: Lay; pusat: Pt }> = ({ o, t, lay, pusat }) => o <= 0.01 ? null : (
  <svg width={lay.w} height={lay.h} style={{ position: "absolute", inset: 0, opacity: o }}>
    {Array.from({ length: 26 }, (_, i) => {
      const a = (i / 26) * Math.PI * 2 + 0.4 * Math.sin(i * 12.9), step = Math.floor(t * 12), r0 = 520 + 130 * Math.abs(Math.sin(i * 7.3 + step * 1.7)), r1 = 1500;
      const c = Math.cos(a), s = Math.sin(a), wdt = 0.016 + 0.012 * Math.abs(Math.sin(i * 3.1));
      return <polygon key={i} points={`${pusat[0] + c * r0},${pusat[1] + s * r0} ${pusat[0] + Math.cos(a - wdt) * r1},${pusat[1] + Math.sin(a - wdt) * r1} ${pusat[0] + Math.cos(a + wdt) * r1},${pusat[1] + Math.sin(a + wdt) * r1}`} fill={TINTA} opacity={0.82} />;
    })}
  </svg>
);
