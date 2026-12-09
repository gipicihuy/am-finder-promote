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

export const RADIUS = 8;
export const RADIUS_SM = 6;
export const BTN_SHADOW = "inset 0 -3px 0 rgba(4, 20, 11, 0.32)";

export const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const FONT = "AXGC, sans-serif";
export const FPS = script.fps;
export const WIDTH = script.width;
export const HEIGHT = script.height;

// Shared spring used for every pop-in so all motion has the same snappy feel
export const POP = { damping: 13, stiffness: 150, mass: 0.6 } as const;
