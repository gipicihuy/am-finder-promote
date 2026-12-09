import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { Sfx } from "../components/Sfx";
import { Glyph } from "../components/Ui";
import { CLAMP, FONT } from "../theme";
import { HEART } from "./icons";

const COMMENTS = [
  { user: "user_01", text: "kak link presetnya mana?", color: "#5b8def", likes: "842" },
  { user: "user_02", text: "xml nya dong kak, plis", color: "#c06cf0", likes: "513" },
  { user: "user_03", text: "linknya mana??", color: "#f0a04b", likes: "297" },
  { user: "user_04", text: "deskripsi kosong juga", color: "#4bd0a0", likes: "120" },
  { user: "user_05", text: "bio juga kosong", color: "#e86a8d", likes: "64" },
  { user: "user_06", text: "kak linknya dong", color: "#8a8f98", likes: "41" },
];

const SHEET_H = 540;
const ROW_H = 66;

type Props = {
  at: number;
};

export const TiktokComments: React.FC<Props> = ({ at }) => {
  const frame = useCurrentFrame();
  const slide = interpolate(frame, [at, at + 12], [1, 0], {
    ...CLAMP,
    easing: Easing.out(Easing.cubic),
  });

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        height: SHEET_H,
        borderRadius: "16px 16px 0 0",
        background: "#121214",
        color: "#ffffff",
        fontFamily: FONT,
        translate: `0px ${slide * SHEET_H}px`,
        zIndex: 30,
      }}
    >
      <Sfx name="whoosh" at={at} volume={0.25} />
      <div
        style={{
          height: 44,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 13,
          fontWeight: 600,
        }}
      >
        2.134 komentar
      </div>
      {COMMENTS.map((comment, i) => {
        const rowAt = at + 14 + i * 9;
        const opacity = interpolate(frame, [rowAt, rowAt + 5], [0, 1], CLAMP);
        return (
          <div
            key={comment.user}
            style={{
              height: ROW_H,
              padding: "0 14px",
              display: "flex",
              alignItems: "flex-start",
              gap: 10,
              opacity,
            }}
          >
            <div style={{ width: 32, height: 32, borderRadius: 16, background: comment.color, flexShrink: 0 }} />
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 3 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: "#9b9ba3" }}>{comment.user}</div>
              <div style={{ fontSize: 14, fontWeight: 500 }}>{comment.text}</div>
              <div style={{ fontSize: 11, color: "#7b7b84" }}>2j   Balas</div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2, paddingTop: 6 }}>
              <Glyph path={HEART} size={16} color="#7b7b84" />
              <span style={{ fontSize: 10, color: "#7b7b84" }}>{comment.likes}</span>
            </div>
          </div>
        );
      })}
      <div
        style={{
          position: "absolute",
          left: 12,
          right: 12,
          bottom: 22,
          height: 38,
          borderRadius: 19,
          padding: "0 16px",
          display: "flex",
          alignItems: "center",
          background: "#2a2a2d",
          fontSize: 13,
          color: "#8c8c94",
        }}
      >
        Tambahkan komentar...
      </div>
    </div>
  );
};
