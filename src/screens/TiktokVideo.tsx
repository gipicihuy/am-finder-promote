import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { Glyph } from "../components/Ui";
import { Tap } from "../components/Tap";
import { CLAMP, FONT } from "../theme";
import { BOOKMARK, CHAT, HEART, SHARE } from "./icons";

const RAIL = [
  { path: HEART, count: "12,4rb" },
  { path: CHAT, count: "2.134" },
  { path: BOOKMARK, count: "3.021" },
  { path: SHARE, count: "892" },
];

const Blob: React.FC<{ x: number; y: number; size: number; color: string }> = ({ x, y, size, color }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: size,
      height: size,
      borderRadius: size / 2,
      background: color,
      filter: "blur(46px)",
      opacity: 0.75,
    }}
  />
);

type Props = {
  tapAt: number;
};

export const TiktokVideo: React.FC<Props> = ({ tapAt }) => {
  const frame = useCurrentFrame();
  const drift = Math.sin(frame / 38);
  const expanded = frame >= tapAt + 3;
  const seek = interpolate(frame, [0, 240], [6, 70], CLAMP);

  return (
    <div style={{ position: "absolute", inset: 0, background: "#08080c", fontFamily: FONT, color: "#ffffff" }}>
      <Blob x={20 + drift * 30} y={180} size={220} color="#6d4aff" />
      <Blob x={180} y={360 - drift * 25} size={260} color="#ff5d8f" />
      <Blob x={50} y={520 + drift * 20} size={200} color="#14b8a6" />

      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 40,
          display: "flex",
          justifyContent: "center",
          alignItems: "flex-start",
          gap: 20,
          fontSize: 15,
          fontWeight: 600,
        }}
      >
        <span style={{ opacity: 0.6 }}>Mengikuti</span>
        <span style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
          Untuk Anda
          <span style={{ width: 26, height: 2, background: "#ffffff" }} />
        </span>
      </div>

      <div
        style={{
          position: "absolute",
          right: 10,
          bottom: 104,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 15,
        }}
      >
        <div style={{ position: "relative", width: 44, height: 56 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 22,
              background: "#5b8def",
              boxShadow: "0 0 0 2px #ffffff",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 13,
              top: 36,
              width: 18,
              height: 18,
              borderRadius: 9,
              background: "#fe2c55",
              fontSize: 14,
              fontWeight: 700,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            +
          </div>
        </div>
        {RAIL.map((item) => (
          <div key={item.count} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
            <Glyph path={item.path} size={30} />
            <span style={{ fontSize: 11, fontWeight: 600 }}>{item.count}</span>
          </div>
        ))}
      </div>

      <div
        style={{
          position: "absolute",
          left: 12,
          right: 66,
          bottom: 66,
          display: "flex",
          flexDirection: "column",
          gap: 6,
        }}
      >
        <div style={{ fontSize: 15, fontWeight: 700 }}>@akun</div>
        {expanded ? (
          <div style={{ fontSize: 13, lineHeight: 1.4 }}>
            preset smooth, cek komentar
            <br />
            #alightmotion #preset #xml #fyp
          </div>
        ) : (
          <div style={{ fontSize: 13, lineHeight: 1.4 }}>
            preset smooth, cek komentar #alightmotion #preset
            <span style={{ opacity: 0.65 }}> ... selengkapnya</span>
          </div>
        )}
        <div style={{ fontSize: 12, opacity: 0.85 }}>suara asli - akun</div>
      </div>

      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 14,
          height: 44,
          padding: "0 10px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          background: "#000000",
          fontSize: 10,
          fontWeight: 600,
        }}
      >
        <span>Beranda</span>
        <span style={{ opacity: 0.6 }}>Teman</span>
        <span
          style={{
            width: 40,
            height: 26,
            borderRadius: 8,
            background: "#ffffff",
            color: "#000000",
            fontSize: 20,
            fontWeight: 700,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          +
        </span>
        <span style={{ opacity: 0.6 }}>Kotak masuk</span>
        <span style={{ opacity: 0.6 }}>Profil</span>
      </div>

      <div
        style={{
          position: "absolute",
          left: 0,
          bottom: 58,
          width: `${seek}%`,
          height: 2,
          background: "#ffffff",
          opacity: 0.8,
        }}
      />
      <Tap x={158} y={668} at={tapAt} />
    </div>
  );
};
