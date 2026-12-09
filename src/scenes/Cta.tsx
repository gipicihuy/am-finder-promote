import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { AmLogo } from "../components/AmLogo";
import { Sfx } from "../components/Sfx";
import { afterHold, CLAMP, EASE_CAMERA, EASE_FAST, FONT, SPRING_SNAP, STAGE, STAGE_BTN_SHADOW } from "../theme";

const slideIn = (frame: number, at: number, offset: number) => {
  const p = interpolate(frame, [at, at + 13], [0, 1], { ...CLAMP, easing: EASE_CAMERA });
  return { opacity: Math.min(1, p * 2.5), transform: `translateY(${(1 - p) * offset}px)` };
};

export const Cta: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const logo = Math.max(0, spring({ frame: afterHold(frame, 4), fps, config: SPRING_SNAP }));
  const btnP = interpolate(frame, [24, 38], [0, 1], { ...CLAMP, easing: EASE_FAST });

  return (
    <AbsoluteFill style={{ fontFamily: FONT, alignItems: "center" }}>
      <Sfx name="finish" at={14} volume={0.45} />

      <div
        style={{
          position: "absolute",
          top: 420,
          opacity: Math.min(1, logo * 1.5),
          transform: `scale(${0.8 + 0.2 * logo})`,
          padding: 36,
          borderRadius: 64,
          background: "#0f0f10",
          boxShadow: "0 30px 70px rgba(29, 27, 20, 0.28)",
        }}
      >
        <AmLogo size={228} frameColor="#f2f2f3" ringColor="#05FAA8" />
      </div>

      <div style={{ position: "absolute", top: 800, fontSize: 96, fontWeight: 700, color: STAGE.ink, ...slideIn(frame, 12, 34) }}>
        AM Preset Finder
      </div>

      <div style={{ position: "absolute", top: 925, fontSize: 52, fontWeight: 500, color: STAGE.muted, ...slideIn(frame, 18, 24) }}>
        Tempel link, dapat preset.
      </div>

      <div
        style={{
          position: "absolute",
          top: 1050,
          padding: "26px 60px",
          borderRadius: 24,
          background: STAGE.accent,
          color: STAGE.accentInk,
          fontSize: 68,
          fontWeight: 700,
          boxShadow: STAGE_BTN_SHADOW,
          transform: `translateY(${(1 - btnP) * 44}px) scale(${0.92 + 0.08 * btnP})`,
        }}
      >
        amfinder.web.id
      </div>

      <div style={{ position: "absolute", top: 1580, fontSize: 28, fontWeight: 500, color: STAGE.muted, ...slideIn(frame, 32, 18) }}>
        Not affiliated with TikTok or Alight Motion.
      </div>
    </AbsoluteFill>
  );
};
