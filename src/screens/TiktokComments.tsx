import React from "react";
import { interpolate } from "remotion";
import { Sfx } from "../components/Sfx";
import { Glyph } from "../components/Ui";
import { CLAMP, SYS_FONT } from "../theme";
import { CLOSE, DISLIKE, GIFT, HEART, IMAGE } from "./icons";

type Item = {
  user: string;
  text: string;
  color: string;
  ring?: boolean;
  likes: string;
  replies?: string;
  creator?: { text: string; likes: string };
};

const COMMENTS: Item[] = [
  { user: "rina.vn", text: "kak link presetnya mana?? 😭", color: "#7c9cf0", ring: true, likes: "842", replies: "Lihat 20 balasan" },
  { user: "dwi_edt", text: "deskripsinya kosong, xml nya dong kak 🙏", color: "#c06cf0", likes: "513", creator: { text: "muncul?", likes: "42" }, replies: "Lihat 2 balasan" },
  { user: "ahmadvn", text: "bio juga kosong 😭", color: "#f0a04b", ring: true, likes: "297" },
  { user: "nayy", text: "udah scroll semua komentar, linknya gaada", color: "#4bd0a0", likes: "120", replies: "Lihat 4 balasan" },
  { user: "kiwi.am", text: "kak linknya dong", color: "#e86a8d", likes: "64" },
  { user: "sarii", text: "preset ketua 😏 tapi linknya mana", color: "#8a8f98", ring: true, likes: "41" },
];

export const SHEET_TOP = 250;
const SHEET_H = 780 - SHEET_TOP;

const Avatar: React.FC<{ color: string; ring?: boolean; size?: number }> = ({ color, ring, size = 32 }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: size / 2,
      flexShrink: 0,
      background: color,
      boxShadow: ring ? "0 0 0 2px #181818, 0 0 0 3.5px #25d3e8" : "none",
    }}
  />
);

const Likes: React.FC<{ n: string }> = ({ n }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 14, color: "#8d8d8d", fontSize: 11.5, paddingTop: 4 }}>
    <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
      <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="#8d8d8d" strokeWidth={2} strokeLinejoin="round">
        <path d={HEART} />
      </svg>
      {n}
    </span>
    <Glyph path={DISLIKE} size={15} color="#8d8d8d" />
  </div>
);

type Props = {
  // 0 = panel tertutup, 1 = terbuka
  sheet: number;
  // frame lokal sejak panel mulai naik, buat animasi scroll
  frame: number;
};

export const TiktokComments: React.FC<Props> = ({ sheet, frame }) => {
  const scroll = interpolate(frame, [26, 110], [0, 150], { ...CLAMP, easing: (t) => t * t * (3 - 2 * t) });
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: SHEET_TOP,
        height: SHEET_H,
        borderRadius: "14px 14px 0 0",
        background: "#181818",
        color: "#ffffff",
        fontFamily: SYS_FONT,
        overflow: "hidden",
        translate: `0px ${(1 - sheet) * SHEET_H}px`,
        zIndex: 30,
      }}
    >
      <Sfx name="whoosh" at={0} volume={0.2} />
      <div style={{ padding: "11px 14px 0", fontSize: 12.5, color: "#9a9a9a" }}>
        Cari: <span style={{ color: "#4da3ff", fontWeight: 600 }}>edit gini bisa dari hp doang</span>
      </div>
      <div style={{ position: "relative", height: 34, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, marginTop: 4 }}>
        241 komentar ≡
        <span style={{ position: "absolute", right: 14, top: 8 }}>
          <Glyph path={CLOSE} size={20} color="#ffffff" />
        </span>
      </div>

      <div style={{ position: "absolute", left: 0, right: 0, top: 84, bottom: 62, overflow: "hidden" }}>
        <div style={{ translate: `0px ${-scroll}px` }}>
          {COMMENTS.map((c, i) => {
            const rowAt = 10 + i * 4;
            const o = interpolate(frame, [rowAt, rowAt + 8], [0, 1], CLAMP);
            return (
              <div key={c.user} style={{ opacity: o, padding: "8px 14px 6px", transform: `translateY(${(1 - o) * 10}px)` }}>
                <div style={{ display: "flex", gap: 10 }}>
                  <Avatar color={c.color} ring={c.ring} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 11.5, fontWeight: 600, color: "#9a9a9a" }}>{c.user}</div>
                    <div style={{ fontSize: 13.5, fontWeight: 500, lineHeight: 1.3, marginTop: 1 }}>{c.text}</div>
                    <div style={{ fontSize: 10.5, color: "#8d8d8d", marginTop: 4 }}>
                      5 j <span style={{ marginLeft: 12, fontWeight: 600 }}>Balas</span>
                    </div>
                  </div>
                  <Likes n={c.likes} />
                </div>
                {c.creator ? (
                  <div style={{ display: "flex", gap: 8, margin: "10px 0 0 38px" }}>
                    <Avatar color="#d98a4e" size={22} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 11, fontWeight: 600, color: "#9a9a9a" }}>
                        akun.edit ft GG <span style={{ color: "#20d5ec" }}>· Pencipta</span>
                      </div>
                      <div style={{ fontSize: 13, fontWeight: 500, marginTop: 1 }}>{c.creator.text}</div>
                      <div style={{ fontSize: 10.5, color: "#8d8d8d", marginTop: 4 }}>
                        5 j <span style={{ marginLeft: 12, fontWeight: 600 }}>Balas</span>
                      </div>
                    </div>
                    <Likes n={c.creator.likes} />
                  </div>
                ) : null}
                {c.replies ? (
                  <div style={{ margin: "9px 0 0 42px", fontSize: 11.5, fontWeight: 600, color: "#9a9a9a" }}>{c.replies} ⌄</div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 62,
          background: "#181818",
          borderTop: "1px solid #262626",
          display: "flex",
          alignItems: "flex-start",
          gap: 8,
          padding: "9px 10px 0",
        }}
      >
        <div style={{ width: 28, height: 28, borderRadius: 14, background: "#343434", flexShrink: 0, marginTop: 3 }} />
        <div
          style={{
            flex: 1,
            height: 34,
            borderRadius: 17,
            padding: "0 12px",
            display: "flex",
            alignItems: "center",
            gap: 10,
            background: "#2b2b2b",
            fontSize: 12,
            color: "#8d8d8d",
          }}
        >
          <span style={{ flex: 1 }}>Tambahkan komentar...</span>
          <Glyph path={IMAGE} size={17} color="#bdbdbd" />
          <span style={{ fontSize: 15, color: "#bdbdbd" }}>@</span>
          <Glyph path={GIFT} size={17} color="#bdbdbd" />
        </div>
      </div>
    </div>
  );
};
