import React from "react";
import { AmLogo } from "../components/AmLogo";
import { Glyph, SearchIcon, Spinner } from "../components/Ui";
import { BTN_SHADOW, COLORS, FONT, RADIUS, RADIUS_SM } from "../theme";
import { CLOSE, LINK_G } from "./icons";

export const LINK = "https://vt.tiktok.com/ZSabc123/";

export const Ornament: React.FC<{ width?: number; color?: string }> = ({ width = 44, color = COLORS.accent }) => (
  <svg width={width} height={width * 0.055 + 1} viewBox="0 0 73 4" preserveAspectRatio="none" fill={color} style={{ flexShrink: 0 }}>
    <path d="M57.2497 0L53.6572 3.60889H0V0H57.2497Z" />
    <path d="M62.4526 0L58.8601 3.60889H56.8293L60.4218 0H62.4526Z" />
    <path d="M67.6555 0L64.063 3.60889H62.0278L65.6247 0H67.6555Z" />
    <path d="M72.8583 0L69.2614 3.60889H67.2307L70.8276 0H72.8583Z" />
  </svg>
);

// Header situs: logo, nama merek, pilihan bahasa, menu. Dipakai di halaman cari.
export const SiteHeader: React.FC = () => (
  <div
    style={{
      position: "absolute",
      left: 0,
      right: 0,
      top: 32,
      height: 54,
      background: COLORS.canvas,
      borderBottom: `1px solid ${COLORS.border}`,
      display: "flex",
      alignItems: "center",
      padding: "0 14px",
      gap: 10,
    }}
  >
    <AmLogo size={28} />
    <div style={{ flex: 1, fontSize: 16, fontWeight: 800, letterSpacing: "0.03em" }}>AM Preset Finder</div>
    <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.textSoft }}>ID ⌄</div>
    <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={COLORS.ink} strokeWidth={2.4} strokeLinecap="round">
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  </div>
);

const Tab: React.FC<{ on?: boolean; label: string; icon: React.ReactNode }> = ({ on, label, icon }) => (
  <div
    style={{
      flex: 1,
      height: 40,
      borderRadius: 11,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: 7,
      fontSize: 13.5,
      fontWeight: 700,
      color: on ? COLORS.ink : COLORS.textSoft,
      background: on ? COLORS.surface3 : "transparent",
      border: on ? `1px solid ${COLORS.borderStrong}` : "1px solid transparent",
    }}
  >
    {icon}
    {label}
  </div>
);

type Props = {
  typed: boolean;
  focused: boolean;
  busy: boolean;
  pressed: boolean;
};

export const FinderPage: React.FC<Props> = ({ typed, focused, busy, pressed }) => (
  <div style={{ position: "absolute", inset: 0, background: COLORS.canvas, fontFamily: FONT, color: COLORS.ink }}>
    {/* titik-titik latar, sama seperti body::before situs */}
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
    <SiteHeader />

    <div style={{ position: "absolute", left: 14, right: 14, top: 102, fontSize: 11.5, lineHeight: 1.4, color: COLORS.muted }}>
      Temukan preset Alight Motion dari link TikTok atau YouTube mana pun
    </div>
    <div style={{ position: "absolute", left: 14, top: 124, display: "flex", alignItems: "center", gap: 9, fontSize: 25, fontWeight: 700, letterSpacing: "-0.035em" }}>
      <Ornament />
      Cari link preset
    </div>

    <div
      style={{
        position: "absolute",
        left: 14,
        right: 14,
        top: 170,
        height: 48,
        boxSizing: "border-box",
        padding: 3,
        borderRadius: 14,
        display: "flex",
        gap: 4,
        background: COLORS.surface,
        border: `1px solid ${COLORS.border}`,
      }}
    >
      <Tab on label="URL Video" icon={<Glyph path={LINK_G} size={17} color={COLORS.accent} />} />
      <Tab label="Cari Preset" icon={<SearchIcon size={15} color={COLORS.accent} />} />
    </div>

    <div style={{ position: "absolute", left: 14, right: 14, top: 230, fontSize: 12, lineHeight: 1.5, color: COLORS.muted }}>
      Masukkan link video TikTok atau YouTube untuk mencari link preset di deskripsi, bio, komentar, dan balasannya.
    </div>

    <div style={{ position: "absolute", left: 14, right: 14, top: 282, height: 46, display: "flex", gap: 9 }}>
      <div
        style={{
          flex: 1,
          minWidth: 0,
          boxSizing: "border-box",
          borderRadius: RADIUS,
          padding: "0 11px",
          display: "flex",
          alignItems: "center",
          gap: 8,
          background: focused ? COLORS.surface2 : COLORS.surface,
          border: `1px solid ${focused ? COLORS.accent : COLORS.border}`,
          boxShadow: focused ? `0 0 0 3px ${COLORS.accentSoft}` : "none",
          fontSize: 12.5,
          fontWeight: 500,
          color: typed ? COLORS.ink : COLORS.muted,
          whiteSpace: "nowrap",
          overflow: "hidden",
        }}
      >
        <SearchIcon size={15} color={COLORS.muted} />
        <span style={{ flex: 1, overflow: "hidden" }}>{typed ? LINK : "https://vt.tiktok.com/xxx"}</span>
        {typed ? <Glyph path={CLOSE} size={15} color={COLORS.muted} /> : null}
      </div>
      <div
        style={{
          boxSizing: "border-box",
          width: 78,
          borderRadius: RADIUS,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 7,
          fontSize: 15,
          fontWeight: 800,
          background: COLORS.accent,
          color: COLORS.accentInk,
          opacity: busy ? 0.6 : 1,
          boxShadow: pressed ? "inset 0 2px 0 rgba(4, 20, 11, 0.32)" : BTN_SHADOW,
          translate: `0px ${pressed ? 2 : 0}px`,
        }}
      >
        {busy ? <Spinner size={15} color={COLORS.accentInk} /> : "Cari"}
      </div>
    </div>

    <div style={{ position: "absolute", left: 14, right: 0, top: 340, display: "flex", gap: 8, overflow: "hidden" }}>
      {["https://vt.tiktok.com/ZSabc123/", "https://www.tiktok.com/@akun.edit/v..."].map((u) => (
        <div
          key={u}
          style={{
            height: 28,
            padding: "0 12px",
            boxSizing: "border-box",
            borderRadius: 14,
            border: `1px solid ${COLORS.border}`,
            background: COLORS.surface,
            display: "flex",
            alignItems: "center",
            fontSize: 10.5,
            color: COLORS.textSoft,
            whiteSpace: "nowrap",
            flexShrink: 0,
          }}
        >
          {u}
        </div>
      ))}
    </div>
  </div>
);
