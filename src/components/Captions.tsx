import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, FONT } from "../theme";
import type { LineTiming } from "../timeline";

type Props = {
  line: LineTiming;
};

export const Captions: React.FC<Props> = ({ line }) => {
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
        top: 1440,
        height: 320,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "center",
        alignContent: "center",
        columnGap: 26,
        rowGap: 4,
        fontFamily: FONT,
        fontWeight: 800,
        fontSize: 88,
        lineHeight: 1.12,
        textAlign: "center",
      }}
    >
      {chunk.words.map((word, i) => {
        const local = Math.max(0, frame - word.start);
        const pop = spring({
          frame: local,
          fps,
          config: { damping: 13, stiffness: 240, mass: 0.6 },
        });
        const visible = frame >= word.start;
        return (
          <span
            key={`${chunk.start}-${i}`}
            style={{
              display: "inline-block",
              opacity: visible ? Math.min(1, pop * 1.6) : 0,
              scale: String(0.65 + 0.35 * pop),
              translate: `0px ${(1 - pop) * 26}px`,
              color: word.hl ? COLORS.accent : COLORS.ink,
              textShadow: word.hl
                ? "0 0 32px rgba(5,250,168,0.45), 0 6px 22px rgba(0,0,0,0.7)"
                : "0 6px 22px rgba(0,0,0,0.75)",
            }}
          >
            {word.text}
          </span>
        );
      })}
    </div>
  );
};
