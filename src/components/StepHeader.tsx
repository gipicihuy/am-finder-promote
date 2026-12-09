import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CLAMP, COLORS, FONT, POP, TONE, TONE_INK } from "../theme";
import type { Step } from "../steps";

const NUMBER: Record<string, number> = { paste: 1, scan: 2, copy: 3 };

export const StepHeader: React.FC<{ step: Step }> = ({ step }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const len = step.end - step.start;
  const first = step.start === 0;
  const s = first ? 1 : spring({ frame, fps, config: POP });
  const badge = first ? 1 : spring({ frame: frame - 4, fps, config: POP });
  const outP = interpolate(frame, [len - 8, len], [1, 0], { ...CLAMP, easing: Easing.in(Easing.quad) });
  // title lands in ghost grey, then firms up to full ink
  const ink = first ? 1 : interpolate(frame, [2, 9], [0, 1], CLAMP);
  const num = NUMBER[step.id];
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 146,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 22,
        fontFamily: FONT,
        opacity: first ? outP : Math.min(outP, interpolate(frame, [0, 4], [0, 1], CLAMP)),
      }}
    >
      <div
        style={{
          padding: "10px 32px",
          borderRadius: 999,
          background: TONE[step.tone],
          color: TONE_INK[step.tone],
          fontSize: 32,
          fontWeight: 700,
          transform: `scale(${0.85 + 0.15 * s})`,
        }}
      >
        {step.pill}
      </div>
      {step.title ? (
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <div
            style={{
              fontSize: 80,
              fontWeight: 700,
              lineHeight: 1.05,
              color: COLORS.ink,
              opacity: 0.35 + 0.65 * ink,
              transform: `translateY(${(1 - s) * 26}px) scale(${0.92 + 0.08 * s})`,
            }}
          >
            {step.title}
          </div>
          {num ? (
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: 16,
                background: COLORS.accent,
                color: COLORS.accentInk,
                fontSize: 40,
                fontWeight: 800,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transform: `scale(${Math.max(0, badge)})`,
              }}
            >
              {num}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};
