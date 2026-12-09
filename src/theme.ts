import script from "./script.json";

export const COLORS = {
  canvas: "#0f0f10",
  surface: "#17171a",
  surface2: "#212126",
  surface3: "#2b2b31",
  ink: "#f2f2f3",
  muted: "#a8a8b1",
  border: "#35353d",
  borderStrong: "#46464f",
  textSoft: "#c9c9d0",
  accent: "#05FAA8",
  accentInk: "#04140b",
  accentSoft: "rgba(5, 250, 168, 0.12)",
  danger: "#ff5d6c",
  dangerInk: "#2a0509",
  dangerSoft: "rgba(255, 93, 108, 0.14)",
} as const;

// Light theme of amfinder.web.id (krem hangat). Dipakai untuk panggung video di luar HP.
// Isi layar HP (TikTok dan finder) tetap pakai COLORS gelap di atas.
export const STAGE = {
  canvas: "#f6efdd",
  surface: "#fdf9ee",
  surface2: "#f1e9d4",
  surface3: "#e8dfc7",
  ink: "#1d1b14",
  muted: "#554f40",
  textSoft: "#38342a",
  border: "#e2d9c1",
  borderStrong: "#d0c5a8",
  accent: "#00694a",
  accentInk: "#ffffff",
  accentSoft: "rgba(0, 105, 74, 0.12)",
  danger: "#b3261e",
  dangerInk: "#ffffff",
  dangerSoft: "rgba(179, 38, 30, 0.08)",
  dot: "rgba(0, 105, 74, 0.3)",
} as const;

export type Tone = "accent" | "danger";

export const TONE: Record<Tone, string> = {
  accent: STAGE.accent,
  danger: STAGE.danger,
};

export const TONE_INK: Record<Tone, string> = {
  accent: STAGE.accentInk,
  danger: STAGE.dangerInk,
};

export const RADIUS = 8;
export const RADIUS_SM = 6;
export const BTN_SHADOW = "inset 0 -3px 0 rgba(4, 20, 11, 0.32)";
export const STAGE_BTN_SHADOW = "inset 0 -3px 0 rgba(0, 0, 0, 0.28)";

// Font bawaan Android untuk layar TikTok (bukan AXGC)
export const SYS_FONT = "Roboto, \"Helvetica Neue\", Arial, sans-serif";

export const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const FONT = "AXGC, sans-serif";
export const FPS = script.fps;
export const WIDTH = script.width;
export const HEIGHT = script.height;

// Shared spring used for every pop-in so all motion has the same snappy feel
export const POP = { damping: 13, stiffness: 150, mass: 0.6 } as const;

// Easing yang dipakai semua transisi supaya geraknya seragam dan halus
export const EASE_OUT = (t: number) => 1 - Math.pow(1 - t, 3);
export const EASE_IO = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
