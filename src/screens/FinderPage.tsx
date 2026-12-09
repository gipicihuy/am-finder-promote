import React from "react";
import { AmLogo } from "../components/AmLogo";
import { Glyph, Spinner } from "../components/Ui";
import { BTN_SHADOW, COLORS, FONT, RADIUS } from "../theme";
import { CLOSE } from "./icons";

export const LINK = "https://vt.tiktok.com/ZSabc123/";

export const Ornament: React.FC<{ width?: number; color?: string }> = ({ width = 44, color = COLORS.accent }) => (
  <svg width={width} height={width * 0.055 + 1} viewBox="0 0 73 4" preserveAspectRatio="none" fill={color} style={{ flexShrink: 0 }}>
    <path d="M57.2497 0L53.6572 3.60889H0V0H57.2497Z" />
    <path d="M62.4526 0L58.8601 3.60889H56.8293L60.4218 0H62.4526Z" />
    <path d="M67.6555 0L64.063 3.60889H62.0278L65.6247 0H67.6555Z" />
    <path d="M72.8583 0L69.2614 3.60889H67.2307L70.8276 0H72.8583Z" />
  </svg>
);

// Ukuran dan posisi mengikuti situs asli (globals.css) pada lebar layar 360px.
// Header 64px, padding atas .main 24px, lalu tagline, judul, tab, subjudul, kolom cari.
export const LAYOUT = {
  header: { top: 30, height: 65 },
  tagline: { top: 119 },
  title: { top: 166 },
  tabs: { top: 211 },
  sub: { top: 285 },
  search: { top: 375, height: 46 },
  chips: { top: 437 },
};
// Seberapa jauh halaman digulung ke atas saat pencarian jalan (kolom cari naik ke y=282)
export const SCROLL_ON_SEARCH = LAYOUT.search.top - 282;
export const SEARCH_BTN_CENTER = { x: 307, y: LAYOUT.search.top + LAYOUT.search.height / 2 };

// Header situs: logo 32px, nama merek 20px, pilihan bahasa, menu
export const SiteHeader: React.FC = () => (
  <div
    style={{
      position: "absolute",
      left: 0,
      right: 0,
      top: LAYOUT.header.top,
      height: LAYOUT.header.height,
      boxSizing: "border-box",
      background: COLORS.canvas,
      borderBottom: `1px solid ${COLORS.border}`,
      display: "flex",
      alignItems: "center",
      padding: "0 14px",
      gap: 14,
    }}
  >
    <AmLogo size={32} />
    <div style={{ flex: 1, fontSize: 18, fontWeight: 800, letterSpacing: "0.04em", lineHeight: 1.15 }}>AM Preset Finder</div>
    <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.textSoft }}>ID ⌄</div>
    <svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke={COLORS.ink} strokeWidth={2.2} strokeLinecap="round">
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  </div>
);

// Ikon tab, disalin dari components/Finder.tsx di situs (UrlIcon dan SearchPresetIcon)
const UrlIcon: React.FC<{ on: boolean }> = ({ on }) => (
  <svg width={20} height={20} viewBox="0 0 48 48" fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, opacity: on ? 1 : 0.55 }}>
    <g transform="scale(2)">
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" stroke={COLORS.ink} strokeWidth={1.9} />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" stroke={COLORS.accent} strokeWidth={1.9} />
    </g>
  </svg>
);

const SearchPresetIcon: React.FC<{ on: boolean }> = ({ on }) => (
  <svg width={20} height={20} viewBox="0 0 48 48" fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, opacity: on ? 1 : 0.55 }}>
    <circle cx={20.5} cy={20.5} r={13.5} stroke={COLORS.ink} strokeWidth={3.3} />
    <path d="M30.1 30.1 43 43" stroke={COLORS.ink} strokeWidth={3.9} />
    <g transform="translate(20.5 20.5) scale(0.62) translate(-24 -24)">
      <g transform="translate(24 24) scale(0.8) translate(-24 -25.7)" stroke={COLORS.accent} strokeWidth={3.8}>
        <path d="M43.5,28.3294a19.5,19.5,0,0,0-39,0" />
        <path d="M18.4694,32.593a6.9229,6.9229,0,0,0,9.79-9.7905" />
        <path d="M23.25,39.1706a11.2273,11.2273,0,1,0,0-22.4545" />
        <path d="M34.6024,38.2223a14.6374,14.6374,0,1,0-20.7-20.7" />
      </g>
    </g>
  </svg>
);

// .mode-tabs: kontrol segmen kaca, lebar mengikuti isi (bukan penuh), pil terang di tab aktif
const Tab: React.FC<{ on?: boolean; label: string; icon: React.ReactNode }> = ({ on, label, icon }) => (
  <div
    style={{
      boxSizing: "border-box",
      height: 44,
      padding: "0 16px 0 14px",
      borderRadius: 12,
      display: "flex",
      alignItems: "center",
      gap: 8,
      fontSize: 16,
      fontWeight: 700,
      letterSpacing: "-0.01em",
      whiteSpace: "nowrap",
      color: on ? COLORS.ink : COLORS.muted,
      border: `1px solid ${on ? "rgba(255, 255, 255, 0.14)" : "transparent"}`,
      background: on ? "linear-gradient(180deg, rgba(255, 255, 255, 0.14), rgba(255, 255, 255, 0.06))" : "transparent",
      boxShadow: on ? "inset 0 1px 0 rgba(255, 255, 255, 0.2), 0 2px 8px rgba(0, 0, 0, 0.4)" : "none",
    }}
  >
    {icon}
    {label}
  </div>
);

const PasteIcon: React.FC = () => (
  <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke={COLORS.muted} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <rect x={8} y={2} width={8} height={4} rx={1} />
    <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
  </svg>
);

const MagnifierIcon: React.FC = () => (
  <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke={COLORS.muted} strokeWidth={2.2} strokeLinecap="round">
    <circle cx={11} cy={11} r={7} />
    <path d="m20 20-3.6-3.6" />
  </svg>
);

type Props = {
  typed: boolean;
  focused: boolean;
  busy: boolean;
  pressed: boolean;
  // seberapa jauh halaman sudah digulung ke atas, dalam px
  scrollY?: number;
};

const SUB = "Masukkan link video TikTok atau YouTube untuk mencari link preset di deskripsi, bio, komentar, dan balasannya.";
const TAGLINE = "Temukan preset Alight Motion dari link TikTok atau YouTube mana pun";

export const FinderPage: React.FC<Props> = ({ typed, focused, busy, pressed, scrollY = 0 }) => (
  <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: COLORS.canvas, fontFamily: FONT, color: COLORS.ink }}>
    <div style={{ position: "absolute", inset: 0, transform: `translateY(${-scrollY}px)` }}>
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

      <div style={{ position: "absolute", left: 14, right: 14, top: LAYOUT.tagline.top, fontSize: 13, lineHeight: 1.5, color: COLORS.muted }}>{TAGLINE}</div>
      <div style={{ position: "absolute", left: 14, top: LAYOUT.title.top, display: "flex", alignItems: "center", gap: 10, fontSize: 26, fontWeight: 700, letterSpacing: "-0.035em", lineHeight: 1.1 }}>
        <Ornament width={73} />
        Cari link preset
      </div>

      <div
        style={{
          position: "absolute",
          left: 14,
          top: LAYOUT.tabs.top,
          boxSizing: "border-box",
          display: "flex",
          gap: 4,
          padding: 6,
          borderRadius: 16,
          border: "1px solid rgba(255, 255, 255, 0.08)",
          background: "rgba(23, 23, 26, 0.6)",
          boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.06)",
        }}
      >
        <Tab on label="URL Video" icon={<UrlIcon on />} />
        <Tab label="Cari Preset" icon={<SearchPresetIcon on={false} />} />
      </div>

      <div style={{ position: "absolute", left: 14, right: 14, top: LAYOUT.sub.top, fontSize: 14.5, lineHeight: 1.6, color: COLORS.muted }}>{SUB}</div>

      <div style={{ position: "absolute", left: 14, right: 14, top: LAYOUT.search.top, height: LAYOUT.search.height, display: "flex", gap: 10 }}>
        <div
          style={{
            position: "relative",
            flex: 1,
            minWidth: 0,
            boxSizing: "border-box",
            borderRadius: RADIUS,
            padding: "0 44px 0 40px",
            display: "flex",
            alignItems: "center",
            background: focused ? COLORS.surface2 : COLORS.surface,
            border: `1px solid ${focused ? COLORS.accent : COLORS.border}`,
            boxShadow: focused ? `0 0 0 3px ${COLORS.accentSoft}` : "none",
            fontSize: 15,
            color: typed ? COLORS.ink : COLORS.muted,
            whiteSpace: "nowrap",
            overflow: "hidden",
          }}
        >
          <span style={{ position: "absolute", left: 12, top: 0, bottom: 0, display: "flex", alignItems: "center" }}>
            <MagnifierIcon />
          </span>
          <span style={{ overflow: "hidden" }}>{typed ? LINK : "https://vt.tiktok.com/xxx atau youtu.be/xxx"}</span>
          <span style={{ position: "absolute", right: 6, top: 0, bottom: 0, width: 30, display: "flex", alignItems: "center", justifyContent: "center" }}>
            {typed ? <Glyph path={CLOSE} size={15} color={COLORS.muted} /> : <PasteIcon />}
          </span>
        </div>
        <div
          style={{
            boxSizing: "border-box",
            padding: "0 24px",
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
          {busy ? <Spinner size={15} color={COLORS.accentInk} /> : "Cari"}
        </div>
      </div>

      <div style={{ position: "absolute", left: 14, right: 0, top: LAYOUT.chips.top, display: "flex", gap: 7, overflow: "hidden" }}>
        {["https://vt.tiktok.com/ZSabc123/", "https://www.tiktok.com/@akun.edit/v..."].map((u) => (
          <div
            key={u}
            style={{
              padding: "6px 12px",
              boxSizing: "border-box",
              borderRadius: 999,
              border: `1px solid ${COLORS.border}`,
              background: COLORS.surface,
              fontSize: 12.5,
              color: COLORS.muted,
              whiteSpace: "nowrap",
              flexShrink: 0,
            }}
          >
            {u}
          </div>
        ))}
      </div>
    </div>
  </div>
);
