import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { Sfx } from "../components/Sfx";
import { CLAMP, COLORS, SYS_FONT } from "../theme";

const STATS = [
  { value: "128", label: "Mengikuti" },
  { value: "41,2rb", label: "Pengikut" },
  { value: "1,3jt", label: "Suka" },
];

const TILES = ["#3b2f7a", "#7a2f55", "#1f6b63", "#6b4a1f", "#2f4f7a", "#5a2f7a"];

export const TiktokProfile: React.FC = () => {
  const frame = useCurrentFrame();
  const mark = interpolate(frame, [6, 12], [0, 1], CLAMP);

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "#000000",
        color: "#ffffff",
        fontFamily: SYS_FONT,
        zIndex: 35,
      }}
    >
      <Sfx name="click" at={0} volume={0.5} />
      <div
        style={{
          position: "absolute",
          left: 14,
          right: 14,
          top: 38,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontSize: 15,
          fontWeight: 600,
        }}
      >
        <span style={{ fontSize: 22 }}>‹</span>
        <span>akun</span>
        <span style={{ fontSize: 18, letterSpacing: 2 }}>···</span>
      </div>

      <div style={{ position: "absolute", left: 138, top: 84, width: 84, height: 84, borderRadius: 42, background: "#5b8def" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 178, textAlign: "center", fontSize: 15, fontWeight: 700 }}>
        @akun
      </div>

      <div style={{ position: "absolute", left: 0, right: 0, top: 212, display: "flex", justifyContent: "center", gap: 34 }}>
        {STATS.map((stat) => (
          <div key={stat.label} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
            <span style={{ fontSize: 17, fontWeight: 700 }}>{stat.value}</span>
            <span style={{ fontSize: 12, color: "#9b9ba3" }}>{stat.label}</span>
          </div>
        ))}
      </div>

      <div style={{ position: "absolute", left: 0, right: 0, top: 278, display: "flex", justifyContent: "center", gap: 6 }}>
        <div
          style={{
            width: 150,
            height: 38,
            borderRadius: 4,
            background: "#fe2c55",
            fontSize: 14,
            fontWeight: 700,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          Ikuti
        </div>
        <div style={{ width: 38, height: 38, borderRadius: 4, background: "#2a2a2d" }} />
      </div>

      <div
        style={{
          position: "absolute",
          left: 90,
          right: 90,
          top: 336,
          height: 42,
          boxSizing: "border-box",
          borderRadius: 10,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 13,
          color: "#9b9ba3",
          border: `2px dashed ${COLORS.danger}`,
          background: COLORS.dangerSoft,
          opacity: mark,
        }}
      >
        Tidak ada bio.
      </div>

      <div style={{ position: "absolute", left: 0, right: 0, top: 404, height: 1, background: "#2a2a2d" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 410, display: "flex", flexWrap: "wrap", gap: 2 }}>
        {TILES.map((color) => (
          <div
            key={color}
            style={{ width: 118.67, height: 150, background: `linear-gradient(180deg, ${color}, #0b0b0e)` }}
          />
        ))}
      </div>
    </div>
  );
};
