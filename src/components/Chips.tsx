import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { CLAMP, COLORS, FONT } from "../theme";
import { Sfx } from "./Sfx";
import { CheckIcon, CrossIcon } from "./Ui";

export type ChipSpec = {
  label: string;
  at: number;
  kind?: "ok" | "bad";
};

export const Chips: React.FC<{ chips: ChipSpec[] }> = ({ chips }) => {
  const frame = useCurrentFrame();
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
      }}
    >
      {chips.map((chip) => {
        const bad = chip.kind === "bad";
        const color = bad ? COLORS.danger : COLORS.accent;
        const p = interpolate(frame, [chip.at, chip.at + 6], [0, 1], {
          ...CLAMP,
          easing: Easing.out(Easing.cubic),
        });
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
              background: COLORS.surface,
              border: `2px solid ${color}`,
              color: COLORS.ink,
              fontSize: 33,
              fontWeight: 600,
              opacity: p,
              translate: `0px ${(1 - p) * 14}px`,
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
                <CrossIcon size={22} color={COLORS.dangerInk} />
              ) : (
                <CheckIcon size={22} color={COLORS.accentInk} />
              )}
            </span>
            {chip.label}
          </div>
        );
      })}
    </div>
  );
};
