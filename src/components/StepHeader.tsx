import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { CLAMP, COLORS, FONT, TONE, TONE_INK } from "../theme";
import type { Step } from "../steps";

export const StepHeader: React.FC<{ step: Step }> = ({ step }) => {
  const frame = useCurrentFrame();
  const len = step.end - step.start;
  const inP = step.start === 0 ? 1 : interpolate(frame, [0, 12], [0, 1], { ...CLAMP, easing: Easing.out(Easing.cubic) });
  const outP = interpolate(frame, [len - 8, len], [1, 0], { ...CLAMP, easing: Easing.in(Easing.quad) });
  const opacity = Math.min(inP, outP);
  const rise = (1 - inP) * 18;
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
        opacity,
        transform: `translateY(${rise}px)`,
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
        }}
      >
        {step.pill}
      </div>
      {step.title ? (
        <div style={{ fontSize: 80, fontWeight: 700, lineHeight: 1.05, color: COLORS.ink }}>{step.title}</div>
      ) : null}
    </div>
  );
};
