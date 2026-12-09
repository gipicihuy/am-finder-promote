import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";

type Props = {
  duration: number;
  children: React.ReactNode;
};

export const SceneShell: React.FC<Props> = ({ duration, children }) => {
  const frame = useCurrentFrame();
  const enter = interpolate(frame, [0, 8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const leave = interpolate(frame, [duration - 6, duration], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill
      style={{
        opacity: Math.min(enter, leave),
        translate: `0px ${(1 - enter) * 36}px`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
