import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { Sfx } from "../components/Sfx";
import { CheckIcon, Spinner } from "../components/Ui";
import { CLAMP, COLORS, FONT } from "../theme";

export type Source = {
  label: string;
  found: number;
};

type Props = {
  sources: Source[];
  doneAt: number[];
  startAt: number;
  endAt: number;
};

export const FinderScan: React.FC<Props> = ({ sources, doneAt, startAt, endAt }) => {
  const frame = useCurrentFrame();
  const opacity = Math.min(
    interpolate(frame, [startAt, startAt + 8], [0, 1], CLAMP),
    interpolate(frame, [endAt - 7, endAt], [1, 0], CLAMP),
  );
  const fill = interpolate(frame, [startAt, ...doneAt], [0, ...doneAt.map((_, i) => (i + 1) / doneAt.length)], CLAMP);

  return (
    <div
      style={{
        position: "absolute",
        left: 16,
        right: 16,
        top: 392,
        fontFamily: FONT,
        color: COLORS.ink,
        opacity,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 12, height: 64 }}>
        <div
          style={{
            width: 40,
            height: 54,
            borderRadius: 8,
            background: "linear-gradient(160deg, #6a6a6d, #d9b98d)",
            flexShrink: 0,
          }}
        />
        <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
          <span style={{ fontSize: 14, fontWeight: 600 }}>@akun.edit</span>
          <span style={{ fontSize: 12, color: COLORS.muted }}>edit gini bisa dari hp doang??</span>
        </div>
      </div>
      {sources.map((source, i) => {
        const done = frame >= doneAt[i];
        return (
          <div
            key={source.label}
            style={{
              height: 52,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              borderTop: `1px solid ${COLORS.border}`,
              fontSize: 15,
              fontWeight: 600,
              color: done ? COLORS.ink : COLORS.muted,
            }}
          >
            <Sfx name="pop" at={doneAt[i]} volume={0.4} />
            {source.label}
            {done ? (
              source.found > 0 ? (
                <span style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: COLORS.accent }}>
                  {source.found} link
                  <span
                    style={{
                      width: 20,
                      height: 20,
                      borderRadius: 10,
                      background: COLORS.accent,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <CheckIcon size={13} color={COLORS.accentInk} />
                  </span>
                </span>
              ) : (
                <span style={{ fontSize: 13, color: COLORS.muted }}>Kosong</span>
              )
            ) : (
              <Spinner size={18} />
            )}
          </div>
        );
      })}
      <div style={{ marginTop: 18, height: 4, borderRadius: 2, background: COLORS.border, overflow: "hidden" }}>
        <div style={{ width: `${fill * 100}%`, height: "100%", background: COLORS.accent }} />
      </div>
    </div>
  );
};
