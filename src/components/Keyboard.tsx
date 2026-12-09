import React from "react";
import { FONT } from "../theme";
import { CheckIcon } from "./Ui";

export const unevenTypingCount = (frame: number, startAt: number, text: string): number => {
  if (frame < startAt) return 0;
  let elapsed = frame - startAt;
  let count = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const pause = ch === "/" || ch === "." || ch === "@" || ch === " " ? 4 : i % 3 === 0 ? 2 : 1;
    if (elapsed < pause) break;
    elapsed -= pause;
    count++;
  }
  return count;
};

const ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
const NUMS = "1234567890";

type Props = {
  clip?: string;
  active?: string;
};

const Key: React.FC<{
  label?: React.ReactNode;
  flex?: number;
  tone?: "letter" | "special" | "enter";
  hot?: boolean;
  size?: number;
}> = ({ label, flex = 1, tone = "letter", hot = false, size = 17 }) => (
  <div
    style={{
      flex,
      height: 38,
      borderRadius: 8,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: size,
      fontWeight: 500,
      color: tone === "enter" ? "#0b2a1f" : "#e8eaed",
      background: hot ? "#6b6f76" : tone === "enter" ? "#7fdcb8" : tone === "special" ? "#2b2d30" : "#3a3c40",
    }}
  >
    {label}
  </div>
);

const Row: React.FC<{ children: React.ReactNode; inset?: number }> = ({ children, inset = 0 }) => (
  <div style={{ display: "flex", gap: 4, padding: `0 ${4 + inset}px`, marginBottom: 4 }}>{children}</div>
);

export const Keyboard: React.FC<Props> = ({ clip, active }) => {
  const lit = active?.toLowerCase();
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        height: 272,
        background: "#1f2023",
        fontFamily: FONT,
        paddingTop: 4,
        boxSizing: "border-box",
        zIndex: 40,
      }}
    >
      <div style={{ height: 38, padding: "0 10px", display: "flex", alignItems: "center", marginBottom: 2 }}>
        {clip ? (
          <div
            style={{
              height: 30,
              maxWidth: 270,
              padding: "0 12px",
              borderRadius: 15,
              background: "#3c4043",
              display: "flex",
              alignItems: "center",
              gap: 8,
              fontSize: 13,
              color: "#e8eaed",
              whiteSpace: "nowrap",
              overflow: "hidden",
            }}
          >
            <svg width={14} height={14} viewBox="0 0 24 24" fill="#e8eaed" style={{ flexShrink: 0 }}>
              <path d="M16 2H8a2 2 0 0 0-2 2v1H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-1V4a2 2 0 0 0-2-2zm-8 2h8v3H8z" />
            </svg>
            {clip}
          </div>
        ) : null}
      </div>
      <Row>
        {NUMS.split("").map((n) => (
          <Key key={n} label={n} size={14} hot={lit === n} />
        ))}
      </Row>
      {ROWS.map((row, i) => (
        <Row key={row} inset={i === 1 ? 14 : 0}>
          {i === 2 ? <Key tone="special" flex={1.5} label="⇧" /> : null}
          {row.split("").map((k) => (
            <Key key={k} label={k} hot={lit === k} />
          ))}
          {i === 2 ? <Key tone="special" flex={1.5} label="⌫" size={15} /> : null}
        </Row>
      ))}
      <Row>
        <Key tone="special" flex={1.5} label="?123" size={13} />
        <Key tone="special" label="," />
        <Key tone="special" label="☺" size={15} />
        <Key flex={4.6} label="Indonesia" size={12} />
        <Key tone="special" label="." hot={lit === "."} />
        <Key tone="enter" flex={1.5} label={<CheckIcon size={18} color="#0b2a1f" />} />
      </Row>
    </div>
  );
};

