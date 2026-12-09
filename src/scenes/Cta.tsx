import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { AmLogo } from "../components/AmLogo";
import { Sfx } from "../components/Sfx";
import { CLAMP, EASE_OUT, FONT, POP, STAGE, STAGE_BTN_SHADOW } from "../theme";

// masuk berurutan: naik 28px sambil memudar masuk, mulai setelah HP selesai keluar
const rise = (frame: number, at: number) => {
  const p = EASE_OUT(interpolate(frame, [at, at + 16], [0, 1], CLAMP));
  return { opacity: p, transform: `translateY(${(1 - p) * 28}px)` };
};

export const Cta: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const logo = Math.max(0, spring({ frame: frame - 6, fps, config: POP }));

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

      <div style={{ position: "absolute", top: 800, fontSize: 96, fontWeight: 700, color: STAGE.ink, ...rise(frame, 12) }}>
        AM Preset Finder
      </div>

      <div style={{ position: "absolute", top: 925, fontSize: 52, fontWeight: 500, color: STAGE.muted, ...rise(frame, 18) }}>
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
          ...rise(frame, 26),
        }}
      >
        amfinder.web.id
      </div>

      <div style={{ position: "absolute", top: 1580, fontSize: 28, fontWeight: 500, color: STAGE.muted, ...rise(frame, 32) }}>
        Not affiliated with TikTok or Alight Motion.
      </div>
    </AbsoluteFill>
  );
};
