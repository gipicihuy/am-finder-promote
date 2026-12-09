import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { AmLogo } from "../components/AmLogo";
import { Sfx } from "../components/Sfx";
import { CLAMP, COLORS, FONT } from "../theme";

const fade = (frame: number, at: number) => interpolate(frame, [at, at + 8], [0, 1], CLAMP);

export const Cta: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ fontFamily: FONT, alignItems: "center" }}>
      <Sfx name="ding" at={14} volume={0.5} />

      <div style={{ position: "absolute", top: 420, opacity: fade(frame, 0) }}>
        <AmLogo size={300} />
      </div>

      <div
        style={{
          position: "absolute",
          top: 770,
          fontSize: 96,
          fontWeight: 700,
          color: COLORS.ink,
          opacity: fade(frame, 4),
        }}
      >
        AM Preset Finder
      </div>

      <div
        style={{
          position: "absolute",
          top: 900,
          fontSize: 52,
          fontWeight: 500,
          color: COLORS.muted,
          opacity: fade(frame, 8),
        }}
      >
        Tempel link, dapat preset.
      </div>

      <div
        style={{
          position: "absolute",
          top: 1030,
          padding: "26px 60px",
          borderRadius: 24,
          background: COLORS.accent,
          color: COLORS.accentInk,
          fontSize: 68,
          fontWeight: 700,
          opacity: fade(frame, 14),
        }}
      >
        amfinder.web.id
      </div>

      <div
        style={{
          position: "absolute",
          top: 1580,
          fontSize: 28,
          fontWeight: 500,
          color: COLORS.muted,
          opacity: fade(frame, 18),
        }}
      >
        Not affiliated with TikTok or Alight Motion.
      </div>
    </AbsoluteFill>
  );
};
