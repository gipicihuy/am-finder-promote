import React from "react";
import { AmLogo } from "../components/AmLogo";
import { SearchIcon, Spinner } from "../components/Ui";
import { BTN_SHADOW, COLORS, FONT, RADIUS, RADIUS_SM } from "../theme";

export const LINK = "vt.tiktok.com/ZSabc123/";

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

    {/* dot grid background, same as the site's body::before */}
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 0,
        height: 320,
        backgroundImage: "radial-gradient(circle at 1px 1px, rgba(5, 250, 168, 0.31) 1px, transparent 1.4px)",
        backgroundSize: "20px 20px",
        WebkitMaskImage: "linear-gradient(to bottom, #000 0%, #000 15%, transparent 100%)",
      }}
    />

    {/* site header: logo + brand + language + menu */}
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 82,
        height: 56,
        background: COLORS.canvas,
        borderBottom: `1px solid ${COLORS.border}`,
        display: "flex",
        alignItems: "center",
        padding: "0 14px",
        gap: 10,
      }}
    >
      <AmLogo size={28} />
      <div style={{ flex: 1, fontSize: 16, fontWeight: 800, letterSpacing: "0.04em" }}>AM Preset Finder</div>
      <div
        style={{
          height: 30,
          padding: "0 10px",
          borderRadius: RADIUS_SM,
          border: `1px solid ${COLORS.border}`,
          display: "flex",
          alignItems: "center",
          fontSize: 11,
          fontWeight: 600,
          color: COLORS.textSoft,
        }}
      >
        EN
      </div>
      <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={COLORS.ink} strokeWidth={2} strokeLinecap="round">
        <path d="M4 7h16M4 12h16M4 17h16" />
      </svg>
    </div>

    <div style={{ position: "absolute", left: 16, right: 16, top: 154 }}>
      <div style={{ fontSize: 11, lineHeight: 1.4, color: COLORS.muted }}>
        Find Alight Motion presets from any TikTok or YouTube link
      </div>
      <div style={{ marginTop: 6, display: "flex", alignItems: "center", gap: 8, fontSize: 24, fontWeight: 700, letterSpacing: "-0.035em" }}>
        <svg width={44} height={3} viewBox="0 0 73 4" preserveAspectRatio="none" fill={COLORS.accent} style={{ flexShrink: 0 }}>
          <path d="M57.2497 0L53.6572 3.60889H0V0H57.2497Z" />
          <path d="M62.4526 0L58.8601 3.60889H56.8293L60.4218 0H62.4526Z" />
          <path d="M67.6555 0L64.063 3.60889H62.0278L65.6247 0H67.6555Z" />
          <path d="M72.8583 0L69.2614 3.60889H67.2307L70.8276 0H72.8583Z" />
        </svg>
        Find preset links
      </div>
    </div>

    <div style={{ position: "absolute", left: 16, right: 16, top: 232, height: 46, display: "flex", gap: 10 }}>
      <div
        style={{
          flex: 1,
          minWidth: 0,
          boxSizing: "border-box",
          borderRadius: RADIUS,
          padding: "0 12px",
          display: "flex",
          alignItems: "center",
          gap: 8,
          background: focused ? COLORS.surface2 : COLORS.surface,
          border: `1px solid ${focused ? COLORS.accent : COLORS.border}`,
          boxShadow: focused ? `0 0 0 3px ${COLORS.accentSoft}` : "none",
          fontSize: 13,
          fontWeight: 500,
          color: typed ? COLORS.ink : COLORS.muted,
          whiteSpace: "nowrap",
          overflow: "hidden",
        }}
      >
        <SearchIcon size={16} color={COLORS.muted} />
        {typed ? LINK : "https://vt.tiktok.com/xxx"}
      </div>
      <div
        style={{
          boxSizing: "border-box",
          padding: "0 18px",
          borderRadius: RADIUS,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          fontSize: 15,
          fontWeight: 800,
          letterSpacing: "-0.015em",
          background: COLORS.accent,
          color: COLORS.accentInk,
          opacity: busy ? 0.55 : 1,
          boxShadow: pressed ? "inset 0 2px 0 rgba(4, 20, 11, 0.32)" : BTN_SHADOW,
          translate: `0px ${pressed ? 2 : 0}px`,
        }}
      >
        {busy ? <Spinner size={16} color={COLORS.accentInk} /> : null}
        {busy ? "Searching" : "Search"}
      </div>
    </div>
  </div>
);
