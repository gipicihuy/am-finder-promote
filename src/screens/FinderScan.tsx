import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Sfx } from "../components/Sfx";
import { CheckIcon, Spinner } from "../components/Ui";
import { CLAMP, COLORS, EASE_WIPE, FONT, SPRING_CRISP } from "../theme";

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

const staggeredProgress = (frame: number, startAt: number, doneAt: number[]): number => {
  const last = doneAt[doneAt.length - 1] ?? startAt + 30;
  const span = Math.max(12, last - startAt);
  const t0 = startAt;
  const t1 = startAt + span * 0.22;
  const t2 = startAt + span * 0.48;
  const t3 = startAt + span * 0.62;
  const t4 = startAt + span * 0.78;
  const t5 = startAt + span * 0.9;
  return interpolate(
    frame,
    [t0, t1, t2, t3, t4, t5, last],
    [0.04, 0.28, 0.31, 0.67, 0.7, 0.91, 1],
    CLAMP,
  );
};

export const FinderScan: React.FC<Props> = ({ sources, doneAt, startAt, endAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startAt || frame >= endAt) return null;

  const enter = spring({ frame: frame - startAt, fps, config: SPRING_CRISP });
  const exit = interpolate(frame, [endAt - 6, endAt], [0, 1], { ...CLAMP, easing: EASE_WIPE });
  const fill = staggeredProgress(frame, startAt, doneAt);

  return (
    <div
      style={{
        position: "absolute",
        left: 16,
        right: 16,
        top: 392,
        fontFamily: FONT,
        color: COLORS.ink,
        transform: `translateY(${(1 - enter) * 26 - exit * 34}px)`,
        opacity: 1 - exit,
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
