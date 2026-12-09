import React from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Sfx } from "../components/Sfx";
import { Banner, CrossIcon, Panel } from "../components/Ui";
import { COLORS, FONT } from "../theme";
import { findWord, type LineTiming } from "../timeline";

const COMMENTS = [
  { user: "@user_01", text: "kak link presetnya mana?", color: "#5b8def" },
  { user: "@user_02", text: "xml nya dong kak, plis", color: "#c06cf0" },
  { user: "@user_03", text: "linknya mana??", color: "#f0a04b" },
  { user: "@user_04", text: "deskripsi kosong juga", color: "#4bd0a0" },
];

export const Problem: React.FC<{ line: LineTiming }> = ({ line }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const bannerIn = spring({ frame: frame - 2, fps, config: { damping: 16, stiffness: 140 } });
  const firstAt = Math.round(0.35 * fps);
  const bioAt = findWord(line, "bio")?.start ?? Math.round(1.4 * fps);
  const bioIn = spring({ frame: frame - bioAt, fps, config: { damping: 11, stiffness: 170 } });
  const stamp = spring({ frame: frame - bioAt - 8, fps, config: { damping: 7, stiffness: 220 } });

  return (
    <AbsoluteFill>
      <Banner top={130} scaleIn={bannerIn}>
        KOMENTAR PENUH <span style={{ color: COLORS.accent }}>"LINK?"</span>
      </Banner>

      {COMMENTS.map((comment, i) => {
        const at = firstAt + i * 11;
        const pop = spring({ frame: frame - at, fps, config: { damping: 14, stiffness: 150 } });
        return (
          <React.Fragment key={comment.user}>
            <Sfx name="pop" at={at} volume={0.5} />
            <Panel
              style={{
                position: "absolute",
                left: 80,
                width: 920,
                top: 320 + i * 190,
                height: 166,
                display: "flex",
                alignItems: "center",
                gap: 28,
                padding: "0 36px",
                opacity: pop,
                translate: `0px ${(1 - pop) * 70}px`,
                scale: String(0.94 + 0.06 * pop),
                fontFamily: FONT,
              }}
            >
              <div
                style={{
                  width: 92,
                  height: 92,
                  borderRadius: 46,
                  background: comment.color,
                  flexShrink: 0,
                }}
              />
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <div style={{ fontSize: 34, fontWeight: 600, color: COLORS.muted }}>{comment.user}</div>
                <div style={{ fontSize: 48, fontWeight: 700, color: COLORS.ink }}>{comment.text}</div>
              </div>
            </Panel>
          </React.Fragment>
        );
      })}

      <Sfx name="click" at={bioAt + 8} volume={0.7} />
      <Panel
        style={{
          position: "absolute",
          left: 80,
          width: 920,
          top: 1110,
          height: 220,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 48px",
          opacity: bioIn,
          translate: `0px ${(1 - bioIn) * 50}px`,
          borderColor: COLORS.danger,
          fontFamily: FONT,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ fontSize: 34, fontWeight: 600, color: COLORS.muted, letterSpacing: "0.08em" }}>
            BIO
          </div>
          <div style={{ fontSize: 66, fontWeight: 800, color: COLORS.muted }}>(kosong)</div>
        </div>
        <div
          style={{
            width: 130,
            height: 130,
            borderRadius: 65,
            background: COLORS.dangerSoft,
            border: `4px solid ${COLORS.danger}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            opacity: Math.min(1, stamp * 1.4),
            scale: String(0.3 + 0.7 * stamp),
          }}
        >
          <CrossIcon size={70} color={COLORS.danger} />
        </div>
      </Panel>
    </AbsoluteFill>
  );
};
