import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { CLAMP } from "../theme";

type Props = {
  x: number;
  y: number;
  at: number;
};

export const Tap: React.FC<Props> = ({ x, y, at }) => {
  const frame = useCurrentFrame();
  if (frame < at || frame > at + 14) return null;
  const opacity = interpolate(frame, [at, at + 3, at + 14], [0, 0.55, 0], CLAMP);
  const scale = interpolate(frame, [at, at + 14], [0.7, 1.35], CLAMP);
  return (
    <div
      style={{
        position: "absolute",
        left: x - 22,
        top: y - 22,
        width: 44,
        height: 44,
        borderRadius: 22,
        background: "rgba(255,255,255,0.7)",
        opacity,
        scale: String(scale),
        zIndex: 70,
        pointerEvents: "none",
      }}
    />
  );
};
