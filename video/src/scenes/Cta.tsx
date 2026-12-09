import React from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { AmLogo } from "../components/AmLogo";
import { Sfx } from "../components/Sfx";
import { COLORS, FONT } from "../theme";

export const Cta: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const logoIn = spring({ frame: frame - 3, fps, config: { damping: 12, stiffness: 120 } });
  const nameIn = spring({ frame: frame - 12, fps, config: { damping: 16, stiffness: 130 } });
  const tagIn = spring({ frame: frame - 20, fps, config: { damping: 16, stiffness: 130 } });
  const pillAt = 30;
  const pillIn = spring({ frame: frame - pillAt, fps, config: { damping: 10, stiffness: 160 } });
  const pulse = 1 + Math.sin(frame / 7) * 0.012;

  return (
    <AbsoluteFill style={{ fontFamily: FONT, alignItems: "center" }}>
      <Sfx name="whoosh" at={0} volume={0.4} />
      <Sfx name="ding" at={pillAt} volume={0.55} />

      <div
        style={{
          position: "absolute",
          top: 330,
          opacity: logoIn,
          scale: String((0.6 + 0.4 * logoIn) * pulse),
        }}
      >
        <AmLogo size={300} />
      </div>

      <div
        style={{
          position: "absolute",
          top: 690,
          fontSize: 92,
          fontWeight: 800,
          color: COLORS.ink,
          opacity: nameIn,
          translate: `0px ${(1 - nameIn) * 30}px`,
        }}
      >
        AM Preset Finder
      </div>

      <div
        style={{
          position: "absolute",
          top: 830,
          fontSize: 52,
          fontWeight: 600,
          color: COLORS.muted,
          opacity: tagIn,
          translate: `0px ${(1 - tagIn) * 30}px`,
        }}
      >
        Tempel link, dapat preset.
      </div>

      <div
        style={{
          position: "absolute",
          top: 960,
          padding: "30px 64px",
          borderRadius: 24,
          background: COLORS.accent,
          color: COLORS.accentInk,
          fontSize: 70,
          fontWeight: 800,
          boxShadow: "inset 0 -8px 0 rgba(0,0,0,0.25)",
          opacity: Math.min(1, pillIn * 1.5),
          scale: String(0.7 + 0.3 * pillIn),
        }}
      >
        amfinder.web.id
      </div>

      <div
        style={{
          position: "absolute",
          top: 1790,
          fontSize: 30,
          fontWeight: 500,
          color: COLORS.muted,
          opacity: tagIn,
        }}
      >
        Not affiliated with TikTok or Alight Motion.
      </div>
    </AbsoluteFill>
  );
};
