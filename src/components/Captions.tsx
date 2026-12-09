import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT, SPRING_CRISP, SPRING_SNAP, STAGE } from "../theme";
import type { LineTiming } from "../timeline";
import { Sfx } from "./Sfx";

type Props = {
  line: LineTiming;
  color: string;
};

export const Captions: React.FC<Props> = ({ line, color }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const chunk = line.chunks.find((c) => frame >= c.start && frame < c.end);
  if (!chunk) return null;

  return (
    <div
      style={{
        position: "absolute",
        left: 80,
        right: 80,
        top: 1650,
        height: 210,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: FONT,
      }}
    >
      {chunk.words.map((word, i) =>
        word.hl ? <Sfx key={`sfx-${chunk.start}-${i}`} name="tick" at={word.start} volume={0.32} /> : null,
      )}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          columnGap: 18,
          maxWidth: 920,
          boxSizing: "border-box",
          padding: "20px 0",
          fontSize: 64,
          fontWeight: 700,
          lineHeight: 1.2,
          textAlign: "center",
        }}
      >
        {chunk.words.map((word, i) => {
          const started = frame >= word.start;
          const rel = frame - word.start;
          const p = started ? spring({ frame: rel, fps, config: word.hl ? SPRING_SNAP : SPRING_CRISP }) : 0;
          const rot = word.hl && started ? (1 - Math.min(1.15, p)) * (i % 2 === 0 ? -4.5 : 4.5) : 0;
          const sc = word.hl && started ? 0.8 + 0.2 * p : 0.92 + 0.08 * p;
          const ty = started ? (1 - p) * (word.hl ? 18 : 10) : 14;

          return (
            <span
              key={`${chunk.start}-${i}`}
              style={{
                display: "inline-block",
                opacity: started ? Math.min(1, 0.25 + 0.75 * p * 1.4) : 0.18,
                transform: `translateY(${ty}px) scale(${sc}) rotate(${rot}deg)`,
                color: word.hl ? color : STAGE.ink,
              }}
            >
              {word.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};
