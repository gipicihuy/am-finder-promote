import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { CLAMP, COLORS } from "../theme";
import { Sfx } from "./Sfx";

export const WIPE_FRAMES = 14;
export const WIPE_SWAP = 8;

export const Wipe: React.FC = () => {
  const frame = useCurrentFrame();
  const x = interpolate(frame, [0, 6, WIPE_SWAP, WIPE_FRAMES], [-2000, -300, -300, 1500], {
    ...CLAMP,
    easing: Easing.inOut(Easing.quad),
  });
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Sfx name="whoosh" at={0} volume={0.45} />
      <div
        style={{
          position: "absolute",
          top: -120,
          bottom: -120,
          left: 0,
          width: 1700,
          background: COLORS.accent,
          transform: `translateX(${x}px) skewX(-14deg)`,
        }}
      />
    </AbsoluteFill>
  );
};
