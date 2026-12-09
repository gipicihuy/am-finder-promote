import React from "react";
import { AmLogo } from "../components/AmLogo";
import { SearchIcon, Spinner } from "../components/Ui";
import { COLORS, FONT } from "../theme";

export const LINK = "tiktok.com/@akun/video/1234567890";

type Props = {
  typed: boolean;
  focused: boolean;
  busy: boolean;
  pressed: boolean;
};

export const FinderPage: React.FC<Props> = ({ typed, focused, busy, pressed }) => (
  <div style={{ position: "absolute", inset: 0, background: COLORS.canvas, fontFamily: FONT, color: COLORS.ink }}>
    <div
      style={{
        position: "absolute",
        left: 12,
        right: 12,
        top: 34,
        height: 34,
        borderRadius: 17,
        background: COLORS.surface2,
        padding: "0 14px",
        display: "flex",
        alignItems: "center",
        gap: 8,
        fontSize: 13,
        color: COLORS.muted,
      }}
    >
      <svg width={12} height={12} viewBox="0 0 24 24" fill={COLORS.muted}>
        <path d="M18 8h-1V6a5 5 0 0 0-10 0v2H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10a2 2 0 0 0-2-2zM9 6a3 3 0 0 1 6 0v2H9z" />
      </svg>
      amfinder.web.id
    </div>

    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 92,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 4,
      }}
    >
      <AmLogo size={46} />
      <div style={{ marginTop: 6, fontSize: 21, fontWeight: 700 }}>AM Preset Finder</div>
      <div style={{ fontSize: 12, fontWeight: 500, color: COLORS.muted }}>
        Find Alight Motion presets from any TikTok link
      </div>
      <div style={{ fontSize: 11, fontWeight: 600, color: COLORS.accent }}>By Givy</div>
    </div>

    <div
      style={{
        position: "absolute",
        left: 16,
        right: 16,
        top: 224,
        height: 46,
        boxSizing: "border-box",
        borderRadius: 12,
        padding: "0 14px",
        display: "flex",
        alignItems: "center",
        gap: 10,
        background: COLORS.surface,
        border: `1.5px solid ${focused ? COLORS.accent : COLORS.border}`,
        fontSize: 14,
        fontWeight: 500,
        color: typed ? COLORS.ink : COLORS.muted,
        whiteSpace: "nowrap",
        overflow: "hidden",
      }}
    >
      <SearchIcon size={18} color={COLORS.muted} />
      {typed ? LINK : "Paste a TikTok video link"}
    </div>

    <div
      style={{
        position: "absolute",
        left: 16,
        right: 16,
        top: 280,
        height: 46,
        boxSizing: "border-box",
        borderRadius: 12,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 10,
        fontSize: 16,
        fontWeight: 700,
        background: busy ? COLORS.accentSoft : COLORS.accent,
        color: busy ? COLORS.accent : COLORS.accentInk,
        border: busy ? `1.5px solid ${COLORS.accent}` : "1.5px solid transparent",
        translate: `0px ${pressed ? 2 : 0}px`,
      }}
    >
      {busy ? <Spinner size={20} /> : null}
      {busy ? "Searching" : "Search"}
    </div>
  </div>
);
