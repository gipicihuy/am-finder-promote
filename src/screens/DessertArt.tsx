import React from "react";

// Ilustrasi CSS sederhana untuk video TikTok di HP (kue crepe di piring gelap), tanpa aset gambar.
const Cream: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: s,
      height: s * 0.8,
      borderRadius: "50% 50% 46% 46%",
      background: "radial-gradient(circle at 40% 30%, #ffffff, #e9e6e1 70%)",
    }}
  />
);

export const DessertArt: React.FC = () => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      overflow: "hidden",
      background: "linear-gradient(180deg, #cfcdc8 0%, #ece9e4 34%, #d6d3cd 100%)",
    }}
  >
    {/* piring belakang */}
    <div
      style={{
        position: "absolute",
        left: 20,
        top: 54,
        width: 330,
        height: 150,
        borderRadius: "50%",
        background: "radial-gradient(ellipse at 50% 40%, #6a6a6d, #404043 75%)",
      }}
    />
    {/* gelas kopi */}
    <div style={{ position: "absolute", left: -6, top: 112, width: 118, height: 40, borderRadius: "30px 30px 6px 6px", background: "#151516" }} />
    <div style={{ position: "absolute", left: 4, top: 148, width: 98, height: 150, borderRadius: "0 0 22px 22px", background: "linear-gradient(180deg,#7a5a45,#5a3f2f)" }} />
    <div style={{ position: "absolute", left: 28, top: 205, width: 50, height: 52, borderRadius: "50%", background: "#1c1c1e" }} />

    {/* piring depan */}
    <div
      style={{
        position: "absolute",
        left: -50,
        top: 318,
        width: 470,
        height: 470,
        borderRadius: "50%",
        background: "radial-gradient(circle at 50% 38%, #66666a, #3a3a3d 78%)",
      }}
    />
    {/* crepe */}
    <div
      style={{
        position: "absolute",
        left: 8,
        top: 476,
        width: 330,
        height: 170,
        borderRadius: "30px 140px 40px 110px / 40px 120px 40px 90px",
        rotate: "-8deg",
        background:
          "repeating-linear-gradient(98deg, transparent 0 20px, rgba(34,20,14,0.92) 20px 29px), linear-gradient(180deg, #d9b98d, #b78f62)",
      }}
    />
    {/* krim di tepi */}
    {[
      [10, 536], [40, 506], [74, 484], [110, 470], [148, 462], [186, 462], [224, 470], [262, 484], [292, 504],
    ].map(([x, y]) => (
      <Cream key={x} x={x} y={y - 22} s={36} />
    ))}
    {/* stroberi */}
    <div
      style={{
        position: "absolute",
        left: 142,
        top: 520,
        width: 78,
        height: 70,
        borderRadius: "46% 54% 52% 48% / 38% 38% 62% 62%",
        rotate: "-6deg",
        background: "radial-gradient(circle at 36% 30%, #ef4a50, #a1161f 80%)",
      }}
    />
    {/* saus cokelat meleleh */}
    {[40, 118, 200, 276].map((x) => (
      <div key={x} style={{ position: "absolute", left: x, top: 620, width: 12, height: 90, borderRadius: 8, background: "#1b0f0b" }} />
    ))}
    <div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center", fontSize: 12, fontWeight: 600, color: "#ffffff", opacity: 0.92, lineHeight: 1.35, textShadow: "0 1px 4px rgba(0,0,0,0.5)" }}>
      - your picture -
      <br />
      ||| yannn
    </div>
  </div>
);
