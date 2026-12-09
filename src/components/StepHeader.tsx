import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CLAMP, EASE_IO, EASE_OUT, FONT, POP, STAGE, TONE, TONE_INK } from "../theme";
import type { Step } from "../steps";

const NUMBER: Record<string, number> = { paste: 1, scan: 2, copy: 3 };

// Header tiap tahap tampil sedikit lebih awal dan hilang sedikit lebih lambat dari tahapnya,
// jadi header lama dan baru saling crossfade (tidak ada jeda atau potong keras).
export const HEADER_LEAD = 8;
export const HEADER_TAIL = 8;
const FADE = 14;

export const StepHeader: React.FC<{ step: Step; lead: number; tail: number }> = ({ step, lead, tail }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const total = step.end - step.start + lead + tail;
  const first = step.start === 0;
  const s = first ? 1 : spring({ frame, fps, config: POP });
  const badge = first ? 1 : spring({ frame: frame - 5, fps, config: POP });
  const inP = first ? 1 : EASE_OUT(interpolate(frame, [0, FADE], [0, 1], CLAMP));
  const outP = EASE_IO(interpolate(frame, [total - FADE, total], [1, 0], CLAMP));
  const opacity = Math.min(inP, outP);
  // judul masuk abu-abu lalu mengeras ke warna penuh
  const ink = first ? 1 : interpolate(frame, [3, 12], [0, 1], CLAMP);
  const num = NUMBER[step.id];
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
        transform: `translateY(${(1 - outP) * -16}px)`,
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
          transform: `scale(${0.88 + 0.12 * s})`,
        }}
      >
        {step.pill}
      </div>
      {step.title ? (
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <div
            style={{
              fontSize: 80,
              fontWeight: 700,
              lineHeight: 1.05,
              color: STAGE.ink,
              opacity: 0.35 + 0.65 * ink,
              transform: `translateY(${(1 - s) * 26}px) scale(${0.94 + 0.06 * s})`,
            }}
          >
            {step.title}
          </div>
          {num ? (
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: 16,
                background: STAGE.accent,
                color: STAGE.accentInk,
                fontSize: 40,
                fontWeight: 800,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transform: `scale(${Math.max(0, badge)})`,
              }}
            >
              {num}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};
