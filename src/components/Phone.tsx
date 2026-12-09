import React from "react";
import { COLORS, FONT, WIDTH } from "../theme";

export const SCREEN_W = 360;
export const SCREEN_H = 780;
export const PHONE_W = 520;
export const PHONE_TOP = 340;
const BEZEL = 10;
const SCALE = (PHONE_W - BEZEL * 2) / SCREEN_W;
export const PHONE_H = Math.round(SCREEN_H * SCALE) + BEZEL * 2;

const StatusBar: React.FC<{ time: string }> = ({ time }) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      right: 0,
      top: 0,
      height: 30,
      padding: "0 24px",
      boxSizing: "border-box",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      fontSize: 12,
      fontWeight: 600,
      color: "#ffffff",
      zIndex: 50,
    }}
  >
    <span>{time}</span>
    <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
      <svg width={15} height={11} viewBox="0 0 15 11" fill="#ffffff">
        <rect x={0} y={7} width={3} height={4} rx={0.8} />
        <rect x={4} y={5} width={3} height={6} rx={0.8} />
        <rect x={8} y={2.5} width={3} height={8.5} rx={0.8} />
        <rect x={12} y={0} width={3} height={11} rx={0.8} />
      </svg>
      <svg width={15} height={11} viewBox="0 0 24 18" fill="none" stroke="#ffffff" strokeWidth={2.6} strokeLinecap="round">
        <path d="M2 6.5a15 15 0 0 1 20 0" />
        <path d="M6 11a9 9 0 0 1 12 0" />
        <circle cx={12} cy={15.5} r={1.4} fill="#ffffff" stroke="none" />
      </svg>
      <span
        style={{
          width: 21,
          height: 11,
          boxSizing: "border-box",
          border: "1.5px solid rgba(255,255,255,0.7)",
          borderRadius: 3.5,
          padding: 1.5,
          display: "block",
        }}
      >
        <span style={{ display: "block", width: "72%", height: "100%", borderRadius: 1.5, background: "#ffffff" }} />
      </span>
    </span>
  </div>
);

type Props = {
  time?: string;
  fullBleed?: boolean;
  children: React.ReactNode;
};

export const Phone: React.FC<Props> = ({ time = "11.23", fullBleed = false, children }) => (
  <div
    style={{
      position: "absolute",
      left: (WIDTH - PHONE_W) / 2,
      top: PHONE_TOP,
      width: PHONE_W,
      height: PHONE_H,
      boxSizing: "border-box",
      padding: fullBleed ? 0 : BEZEL,
      borderRadius: fullBleed ? 0 : 64,
      background: fullBleed ? "transparent" : "#050506",
      boxShadow: fullBleed ? "none" : `inset 0 0 0 2px ${COLORS.border}, 0 40px 90px rgba(29, 27, 20, 0.32)`,
    }}
  >
    <div
      style={{
        position: "relative",
        width: SCREEN_W * SCALE,
        height: SCREEN_H * SCALE,
        borderRadius: fullBleed ? 0 : 28 * SCALE,
        overflow: "hidden",
        background: "#000000",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: SCREEN_W,
          height: SCREEN_H,
          transformOrigin: "0 0",
          transform: `scale(${SCALE})`,
          overflow: "hidden",
          fontFamily: FONT,
        }}
      >
        {children}
        {fullBleed ? null : <StatusBar time={time} />}
        {fullBleed ? null : (
          <div
            style={{
              position: "absolute",
              left: 175,
              top: 9,
              width: 10,
              height: 10,
              borderRadius: 5,
              background: "#000000",
              boxShadow: "0 0 0 1.5px #1a1a1d",
              zIndex: 60,
            }}
          />
        )}
        <div
          style={{
            position: "absolute",
            left: 130,
            bottom: 6,
            width: 100,
            height: 4,
            borderRadius: 2,
            background: "rgba(255,255,255,0.6)",
            zIndex: 60,
          }}
        />
      </div>
    </div>
  </div>
);
