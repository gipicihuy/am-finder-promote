import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CLAMP, SPRING_SETTLE } from "../theme";

type Props = {
  fadeIn: number;
  rise?: number;
  children: React.ReactNode;
};

export const Fade: React.FC<Props> = ({ fadeIn, rise = 0, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: SPRING_SETTLE });
  const o = interpolate(frame, [0, fadeIn], [0, 1], CLAMP);
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        opacity: o,
        transform: `translateY(${(1 - s) * rise}px) scale(${0.94 + 0.06 * s})`,
        transformOrigin: "50% 50%",
      }}
    >
      {children}
    </div>
  );
};
