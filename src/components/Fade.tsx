import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { CLAMP } from "../theme";

type Props = {
  fadeIn: number;
  rise?: number;
  children: React.ReactNode;
};

export const Fade: React.FC<Props> = ({ fadeIn, rise = 0, children }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, fadeIn], [0, 1], { ...CLAMP, easing: Easing.out(Easing.cubic) });
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        opacity: p,
        transform: `translateY(${(1 - p) * rise}px) scale(${0.985 + 0.015 * p})`,
        transformOrigin: "50% 50%",
      }}
    >
      {children}
    </div>
  );
};
