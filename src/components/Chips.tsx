import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CLAMP, EASE_IO, FONT, POP, STAGE } from "../theme";
import { Sfx } from "./Sfx";
import { CheckIcon, CrossIcon } from "./Ui";

export type ChipSpec = {
  label: string;
  at: number;
  kind?: "ok" | "bad";
};

export const Chips: React.FC<{ chips: ChipSpec[]; len: number }> = ({ chips, len }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const exit = EASE_IO(interpolate(frame, [len - 10, len], [1, 0], CLAMP));
  return (
    <div
      style={{
        position: "absolute",
        left: 80,
        right: 80,
        top: 1476,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        gap: 14,
        fontFamily: FONT,
        opacity: exit,
        transform: `translateY(${(1 - exit) * 14}px)`,
      }}
    >
      {chips.map((chip) => {
        const bad = chip.kind === "bad";
        const color = bad ? STAGE.danger : STAGE.accent;
        const p = Math.max(0, spring({ frame: frame - chip.at, fps, config: POP }));
        return (
          <div
            key={chip.label}
            style={{
              height: 64,
              padding: "0 28px 0 12px",
              boxSizing: "border-box",
              borderRadius: 32,
              display: "flex",
              alignItems: "center",
              gap: 14,
              background: STAGE.surface,
              border: `2px solid ${color}`,
              color: STAGE.ink,
              boxShadow: "0 6px 18px rgba(29, 27, 20, 0.08)",
              fontSize: 33,
              fontWeight: 600,
              opacity: Math.min(1, p * 1.6),
              transform: `translateY(${(1 - p) * 22}px) scale(${0.85 + 0.15 * p})`,
            }}
          >
            <Sfx name="pop" at={chip.at} volume={0.3} />
            <span
              style={{
                width: 38,
                height: 38,
                borderRadius: 19,
                background: color,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {bad ? (
                <CrossIcon size={22} color={STAGE.dangerInk} />
              ) : (
                <CheckIcon size={22} color={STAGE.accentInk} />
              )}
            </span>
            {chip.label}
          </div>
        );
      })}
    </div>
  );
};
