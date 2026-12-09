import React from "react";
import { useCurrentFrame } from "remotion";
import { EASE_OUT, FONT, STAGE } from "../theme";
import type { LineTiming } from "../timeline";

type Props = {
  line: LineTiming;
  color: string;
};

export const Captions: React.FC<Props> = ({ line, color }) => {
  const frame = useCurrentFrame();
  const chunk = line.chunks.find((c) => frame >= c.start && frame < c.end);
  if (!chunk) return null;
  const k = Math.min(1, (frame - chunk.start + 1) / 7, (chunk.end - frame) / 7);
  const chunkOpacity = EASE_OUT(Math.max(0, Math.min(1, k)));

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
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          columnGap: 18,
          maxWidth: 920,
          boxSizing: "border-box",
          padding: "20px 0",
          borderRadius: 36,
          fontSize: 64,
          fontWeight: 700,
          lineHeight: 1.2,
          textAlign: "center",
          opacity: chunkOpacity,
          transform: `translateY(${(1 - chunkOpacity) * 14}px)`,
        }}
      >
        {chunk.words.map((word, i) => (
          <span
            key={`${chunk.start}-${i}`}
            style={{
              opacity: 0.3 + 0.7 * Math.max(0, Math.min(1, (frame - word.start + 1) / 6)),
              transform: `translateY(${(1 - Math.max(0, Math.min(1, (frame - word.start + 1) / 6))) * 10}px)`,
              color: word.hl ? color : STAGE.ink,
            }}
          >
            {word.text}
          </span>
        ))}
      </div>
    </div>
  );
};
