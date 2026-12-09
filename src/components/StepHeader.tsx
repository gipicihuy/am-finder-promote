import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { afterHold, CLAMP, EASE_WIPE, FONT, SPRING_SNAP, STAGE, TONE } from "../theme";
import type { Step } from "../steps";
import { Sfx } from "./Sfx";

export const HEADER_LEAD = 0;
export const HEADER_TAIL = 0;

export const StepHeader: React.FC<{ step: Step; lead: number; tail: number }> = ({ step, lead, tail }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const total = step.end - step.start + lead + tail;
  const first = step.start === 0;
  const hit = first ? 1 : spring({ frame: afterHold(frame, 3), fps, config: SPRING_SNAP });
  const exit = interpolate(frame, [total - 8, total], [0, 1], { ...CLAMP, easing: EASE_WIPE });
  const text = step.title || step.pill;

  return (
    <div
      style={{
        position: "absolute",
        left: 64,
        right: 64,
        top: 156,
        display: "flex",
        justifyContent: "center",
        fontFamily: FONT,
        overflow: "hidden",
      }}
    >
      {first ? null : <Sfx name="pop" at={3} volume={0.32} />}
      <div
        style={{
          fontSize: 88,
          fontWeight: 800,
          lineHeight: 1.02,
          letterSpacing: "-0.03em",
          textAlign: "center",
          color: step.tone === "danger" ? TONE.danger : STAGE.ink,
          transform: `translateY(${(1 - hit) * 90 - exit * 110}px) scale(${0.86 + 0.14 * hit})`,
        }}
      >
        {text}
      </div>
    </div>
  );
};
