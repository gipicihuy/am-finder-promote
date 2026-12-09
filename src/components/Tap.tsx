import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { CLAMP, EASE_CAMERA, EASE_FAST } from "../theme";
import { Sfx } from "./Sfx";

type Props = {
  x: number;
  y: number;
  at: number;
};

export const Tap: React.FC<Props> = ({ x, y, at }) => {
  const frame = useCurrentFrame();
  const enterAt = at - 8;
  if (frame < enterAt || frame > at + 18) return null;

  const moveT = interpolate(frame, [enterAt, at], [0, 1], { ...CLAMP, easing: EASE_CAMERA });
  const sx = x + 38;
  const sy = y + 62;
  const cx = x + 54;
  const cy = y + 14;
  const inv = 1 - moveT;
  const curX = inv * inv * sx + 2 * inv * moveT * cx + moveT * moveT * x;
  const curY = inv * inv * sy + 2 * inv * moveT * cy + moveT * moveT * y;

  const press = frame >= at ? interpolate(frame, [at, at + 3, at + 8], [1, 0.82, 1], CLAMP) : 1;
  const dotOpacity = frame < at ? interpolate(frame, [enterAt, enterAt + 3], [0, 0.9], CLAMP) : interpolate(frame, [at + 5, at + 13], [0.9, 0], CLAMP);

  const rippleP = interpolate(frame, [at, at + 16], [0, 1], { ...CLAMP, easing: EASE_FAST });
  const rippleOpacity = frame >= at ? interpolate(frame, [at, at + 3, at + 16], [0, 0.75, 0], CLAMP) : 0;
  const rippleScale = 0.45 + 1.45 * rippleP;

  return (
    <>
      <Sfx name="click" at={at} volume={0.45} />
      {frame >= at ? (
        <div
          style={{
            position: "absolute",
            left: x - 22,
            top: y - 22,
            width: 44,
            height: 44,
            borderRadius: 22,
            border: "2.5px solid rgba(255,255,255,0.85)",
            opacity: rippleOpacity,
            transform: `scale(${rippleScale})`,
            zIndex: 69,
            pointerEvents: "none",
          }}
        />
      ) : null}
      <div
        style={{
          position: "absolute",
          left: curX - 16,
          top: curY - 16,
          width: 32,
          height: 32,
          borderRadius: 16,
          background: "rgba(255,255,255,0.88)",
          boxShadow: "0 4px 12px rgba(0,0,0,0.35)",
          opacity: dotOpacity,
          transform: `scale(${press})`,
          zIndex: 70,
          pointerEvents: "none",
        }}
      />
    </>
  );
};
