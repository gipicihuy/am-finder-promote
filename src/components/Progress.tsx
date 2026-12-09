import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { CLAMP, COLORS, TONE } from "../theme";
import { STEPS } from "../steps";

export const Progress: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 80, right: 80, top: 80, display: "flex", gap: 10 }}>
      {STEPS.map((step) => {
        const fill = interpolate(frame, [step.start, step.end], [0, 1], CLAMP);
        return (
          <div
            key={step.id}
            style={{ flex: 1, height: 8, borderRadius: 4, background: COLORS.border, overflow: "hidden" }}
          >
            <div style={{ width: `${fill * 100}%`, height: "100%", background: TONE[step.tone] }} />
          </div>
        );
      })}
    </div>
  );
};
