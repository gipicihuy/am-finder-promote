import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Sfx } from "../components/Sfx";
import { Tap } from "../components/Tap";
import { CheckIcon } from "../components/Ui";
import { BTN_SHADOW, CLAMP, POP, COLORS, FONT, RADIUS, RADIUS_SM } from "../theme";

const RESULTS = [
  { badge: "5MB", title: "5MB link", url: "alight.link/a1b2c3", primary: "Open" },
  { badge: "XML", title: "XML Google Drive link", url: "drive.google.com/file/d/1AbC...", primary: "Get file" },
];

const Button: React.FC<{ label: string; filled?: boolean; done?: boolean }> = ({ label, filled, done }) => (
  <div
    style={{
      flex: 1,
      height: 36,
      boxSizing: "border-box",
      borderRadius: RADIUS,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: 6,
      fontSize: 13,
      fontWeight: 800,
      boxShadow: filled || done ? BTN_SHADOW : "none",
      background: filled || done ? COLORS.accent : COLORS.surface3,
      color: filled || done ? COLORS.accentInk : COLORS.ink,
      border: filled || done ? "1px solid transparent" : `1px solid ${COLORS.border}`,
    }}
  >
    {done ? <CheckIcon size={14} color={COLORS.accentInk} /> : null}
    {label}
  </div>
);

type Props = {
  at: number;
  copyAt: number;
};

export const FinderResults: React.FC<Props> = ({ at, copyAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const copied = frame >= copyAt + 2;
  const toast = interpolate(frame, [copyAt + 2, copyAt + 6, copyAt + 40, copyAt + 48], [0, 1, 1, 0], CLAMP);

  return (
    <div style={{ position: "absolute", left: 16, right: 16, top: 352, fontFamily: FONT, color: COLORS.ink }}>
      <Sfx name="ding" at={at} volume={0.5} />
      <Sfx name="click" at={copyAt} volume={0.6} />
      <div
        style={{
          height: 30,
          fontSize: 14,
          fontWeight: 700,
          opacity: interpolate(frame, [at, at + 6], [0, 1], CLAMP),
        }}
      >
        2 link ditemukan
      </div>
      {RESULTS.map((row, i) => {
        const start = at + i * 6;
        const p = Math.max(0, spring({ frame: frame - start, fps, config: POP }));
        const isCopied = i === 0 && copied;
        return (
          <div
            key={row.badge}
            style={{
              marginBottom: 10,
              padding: 14,
              boxSizing: "border-box",
              borderRadius: 14,
              background: COLORS.surface,
              border: `1.5px solid ${isCopied ? COLORS.accent : COLORS.border}`,
              opacity: Math.min(1, p * 1.6),
              transform: `translateY(${(1 - p) * 34}px) scale(${0.94 + 0.06 * p})`,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10, height: 26 }}>
              <span
                style={{
                  padding: "3px 8px",
                  borderRadius: RADIUS_SM,
                  border: "1px solid rgba(5, 250, 168, 0.45)",
                  background: COLORS.accentSoft,
                  color: COLORS.accent,
                  fontSize: 10.5,
                  letterSpacing: "0.04em",
                  textTransform: "uppercase",
                  fontWeight: 700,
                }}
              >
                {row.badge}
              </span>
              <span style={{ fontSize: 15, fontWeight: 700 }}>{row.title}</span>
            </div>
            <div style={{ marginTop: 6, height: 18, fontSize: 12, color: COLORS.muted }}>{row.url}</div>
            <div style={{ marginTop: 12, display: "flex", gap: 10 }}>
              <Button label={isCopied ? "Copied" : "Copy"} done={isCopied} />
              <Button label={row.primary} filled />
            </div>
          </div>
        );
      })}
      <Tap x={87} y={124} at={copyAt} />
      <div
        style={{
          position: "absolute",
          left: 0,
          width: 328,
          top: 330,
          display: "flex",
          justifyContent: "center",
          opacity: toast,
        }}
      >
        <span
          style={{
            padding: "9px 20px",
            borderRadius: 20,
            background: "#303134",
            color: "#ffffff",
            fontSize: 13,
            fontWeight: 500,
          }}
        >
          Link disalin
        </span>
      </div>
    </div>
  );
};
