import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { CLAMP, COLORS, FONT, TONE, TONE_INK } from "../theme";
import type { Step } from "../steps";

export const StepHeader: React.FC<{ step: Step }> = ({ step }) => {
  const frame = useCurrentFrame();
  const opacity = step.start === 0 ? 1 : interpolate(frame, [0, 6], [0, 1], CLAMP);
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
