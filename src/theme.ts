import script from "./script.json";

export const COLORS = {
  canvas: "#0f0f10",
  surface: "#17171a",
  surface2: "#1e1e22",
  surface3: "#26262b",
  ink: "#f2f2f3",
  muted: "#9b9ba3",
  border: "#2c2c33",
  accent: "#05FAA8",
  accentInk: "#04140b",
  accentSoft: "rgba(5, 250, 168, 0.12)",
  danger: "#ff5d6c",
  dangerInk: "#2a0509",
  dangerSoft: "rgba(255, 93, 108, 0.14)",
} as const;

export type Tone = "accent" | "danger";

export const TONE: Record<Tone, string> = {
  accent: COLORS.accent,
  danger: COLORS.danger,
};

export const TONE_INK: Record<Tone, string> = {
  accent: COLORS.accentInk,
  danger: COLORS.dangerInk,
};

export const TONE_GLOW: Record<Tone, string> = {
  accent: "rgba(5, 250, 168, 0.2)",
  danger: "rgba(255, 93, 108, 0.22)",
};

export const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const FONT = "AXGC, sans-serif";
export const FPS = script.fps;
export const WIDTH = script.width;
export const HEIGHT = script.height;
