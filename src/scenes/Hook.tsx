import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { AmLogo } from "../components/AmLogo";
import { Sfx } from "../components/Sfx";
import { Banner } from "../components/Ui";
import { COLORS, FONT } from "../theme";
import { findWord, type LineTiming } from "../timeline";

const HEART =
  "M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z";
const CHAT = "M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z";
const SHARE =
  "M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z";

const SideIcon: React.FC<{ path: string }> = ({ path }) => (
  <div
    style={{
      width: 88,
      height: 88,
      borderRadius: 44,
      background: "rgba(255,255,255,0.08)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    }}
  >
    <svg width={44} height={44} viewBox="0 0 24 24" fill={COLORS.ink}>
      <path d={path} />
    </svg>
  </div>
);

export const Hook: React.FC<{ line: LineTiming }> = ({ line }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const bannerIn = spring({ frame: frame - 2, fps, config: { damping: 16, stiffness: 140 } });
  const cardIn = spring({ frame: frame - 6, fps, config: { damping: 16, stiffness: 110 } });
  const tagAt = findWord(line, "link-nya")?.start ?? Math.round(1.4 * fps);
  const tagIn = spring({ frame: frame - tagAt, fps, config: { damping: 8, stiffness: 190 } });
  const shake = frame > tagAt ? Math.sin(frame / 2.1) * 2.4 : 0;
  const progress = interpolate(frame, [0, line.durationFrames], [8, 72], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill>
      <Sfx name="whoosh" at={0} volume={0.45} />
      <Sfx name="pop" at={tagAt} volume={0.7} />
      <Banner top={130} scaleIn={bannerIn}>
        <span style={{ color: COLORS.accent }}>LINK-NYA</span> NGILANG?!
      </Banner>

      <div
        style={{
          position: "absolute",
          left: 240,
          top: 340,
          width: 600,
          height: 980,
          borderRadius: 48,
          boxSizing: "border-box",
          overflow: "hidden",
          background: "linear-gradient(180deg, #1a1f1d 0%, #0d1411 100%)",
          border: `2px solid ${COLORS.border}`,
          opacity: cardIn,
          scale: String(0.88 + 0.12 * cardIn),
          translate: `0px ${(1 - cardIn) * 60}px`,
          fontFamily: FONT,
        }}
      >
        <div style={{ position: "absolute", top: 36, left: 40, fontSize: 40, fontWeight: 600, color: COLORS.muted }}>
          @akun
        </div>
        <div
          style={{
            position: "absolute",
            top: 250,
            left: 0,
            right: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 30,
          }}
        >
          <AmLogo size={250} />
          <div style={{ fontSize: 50, fontWeight: 800, color: COLORS.ink, letterSpacing: "0.04em" }}>
            PRESET AM
          </div>
        </div>
        <div style={{ position: "absolute", right: 28, top: 520, display: "flex", flexDirection: "column", gap: 28 }}>
          <SideIcon path={HEART} />
          <SideIcon path={CHAT} />
          <SideIcon path={SHARE} />
        </div>
        <div style={{ position: "absolute", left: 40, bottom: 110, fontSize: 40, fontWeight: 500, color: COLORS.ink }}>
          preset smooth, cek komentar
        </div>
        <div
          style={{
            position: "absolute",
            left: 40,
            right: 40,
            bottom: 52,
            height: 8,
            borderRadius: 4,
            background: "rgba(255,255,255,0.14)",
          }}
        >
          <div style={{ width: `${progress}%`, height: "100%", borderRadius: 4, background: COLORS.ink }} />
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: 520,
          top: 1235,
          padding: "22px 40px",
          borderRadius: 24,
          background: COLORS.dangerSoft,
          border: `3px solid ${COLORS.danger}`,
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: 60,
          color: COLORS.danger,
          opacity: Math.min(1, tagIn * 1.5),
          scale: String(0.4 + 0.6 * tagIn),
          rotate: `${-7 + shake}deg`,
          boxShadow: "0 18px 50px rgba(0,0,0,0.55)",
        }}
      >
        Link: ???
      </div>
    </AbsoluteFill>
  );
};
