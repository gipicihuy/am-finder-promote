import React from "react";
import { Glyph, SearchIcon } from "../components/Ui";
import { Tap } from "../components/Tap";
import { CLAMP, SYS_FONT } from "../theme";
import { BAG, BOOKMARK, CHAT, HEART, HOME, INBOX, PERSON, SHARE } from "./icons";
import { DessertArt } from "./DessertArt";

const RAIL = [
  { path: HEART, count: "85,3 rb", y: 436 },
  { path: CHAT, count: "241", y: 490 },
  { path: BOOKMARK, count: "30,5 rb", y: 541 },
  { path: SHARE, count: "6.540", y: 592 },
];

// Tempat video saat panel komentar terbuka: kotak 166px di tengah atas, seperti di TikTok asli
export const THUMB_W = 166;
export const THUMB_TOP = 36;

type Props = {
  tapAt: number;
  // 0 = feed penuh, 1 = panel komentar terbuka (video mengecil ke atas)
  sheet: number;
  frame: number;
};

const Nav: React.FC<{ path?: string; label: string; badge?: string; on?: boolean }> = ({ path, label, badge, on }) => (
  <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: 2, width: 64 }}>
    {path ? <Glyph path={path} size={20} color={on ? "#ffffff" : "#c8c8c8"} /> : null}
    <span style={{ fontSize: 9.5, fontWeight: 700, color: on ? "#ffffff" : "#c8c8c8" }}>{label}</span>
    {badge ? (
      <span
        style={{
          position: "absolute",
          top: -5,
          left: 34,
          minWidth: 22,
          height: 14,
          borderRadius: 7,
          background: "#fe2c55",
          fontSize: 9,
          fontWeight: 700,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {badge}
      </span>
    ) : null}
  </div>
);

export const TiktokVideo: React.FC<Props> = ({ tapAt, sheet, frame }) => {
  const expanded = frame >= tapAt + 3;
  const ui = Math.max(0, 1 - sheet * 2.4);
  const s = THUMB_W / 360;
  // video morph: layar penuh -> kotak kecil di atas
  const scale = 1 - (1 - s) * sheet;
  const tx = ((360 - THUMB_W) / 2) * sheet;
  const ty = THUMB_TOP * sheet;
  const seek = Math.min(70, 3 + frame / 4);

  return (
    <div style={{ position: "absolute", inset: 0, background: "#000000", fontFamily: SYS_FONT, color: "#ffffff" }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 360,
          height: 780,
          transformOrigin: "0 0",
          transform: `translate(${tx}px, ${ty}px) scale(${scale})`,
          overflow: "hidden",
          borderRadius: 14 * sheet,
        }}
      >
        <DessertArt />
        <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.38)" }} />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 330, background: "linear-gradient(180deg, rgba(0,0,0,0), rgba(0,0,0,0.7))" }} />
      </div>

      <div style={{ position: "absolute", inset: 0, opacity: ui }}>
        {/* tab atas */}
        <svg style={{ position: "absolute", left: 12, top: 44 }} width={26} height={28} viewBox="0 0 26 28" fill="none" stroke="#ffffff" strokeWidth={2} strokeLinejoin="round">
          <rect x={3} y={10} width={20} height={14} rx={3} />
          <path d="M9 3l4 6 4-6" strokeLinecap="round" />
        </svg>
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 48,
            display: "flex",
            justifyContent: "center",
            alignItems: "flex-start",
            gap: 13,
            fontSize: 13.5,
            fontWeight: 600,
            paddingLeft: 24,
          }}
        >
          <span style={{ opacity: 0.7 }}>Komunitas</span>
          <span style={{ opacity: 0.7 }}>Teman</span>
          <span style={{ opacity: 0.7 }}>Mengikuti</span>
          <span style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
            Saran
            <span style={{ width: 24, height: 2, background: "#ffffff", borderRadius: 1 }} />
          </span>
        </div>
        <div style={{ position: "absolute", right: 14, top: 46 }}>
          <SearchIcon size={22} color="#ffffff" />
        </div>

        {/* rail kanan */}
        <div style={{ position: "absolute", right: 7, top: 380, width: 48, height: 60 }}>
          <div style={{ width: 42, height: 42, borderRadius: 21, margin: "0 auto", background: "linear-gradient(150deg,#f2c27b,#d98a4e)", boxShadow: "0 0 0 1.5px #ffffff" }} />
          <div
            style={{
              position: "absolute",
              left: 15,
              top: 33,
              width: 18,
              height: 18,
              borderRadius: 9,
              background: "#fe2c55",
              fontSize: 14,
              fontWeight: 700,
              lineHeight: "17px",
              textAlign: "center",
            }}
          >
            +
          </div>
        </div>
        {RAIL.map((item) => (
          <div key={item.count} style={{ position: "absolute", right: 7, top: item.y, width: 48, display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
            <Glyph path={item.path} size={29} />
            <span style={{ fontSize: 11, fontWeight: 600 }}>{item.count}</span>
          </div>
        ))}
        <div style={{ position: "absolute", right: 11, top: 646, width: 40, height: 40, borderRadius: 20, background: "linear-gradient(150deg,#f6b8d4,#c5d8ff)", boxShadow: "0 0 0 3px #1c1c1c" }} />

        {/* teks bawah */}
        <div style={{ position: "absolute", left: 11, right: 70, top: expanded ? 604 : 631, display: "flex", flexDirection: "column", gap: 4 }}>
          <div style={{ fontSize: 15, fontWeight: 700 }}>
            akun.edit ft GG <span style={{ fontWeight: 500, opacity: 0.8 }}>· 6 j lalu</span>
          </div>
          {expanded ? (
            <div style={{ fontSize: 12.5, lineHeight: 1.4 }}>
              edit gini bisa dari hp doang?? cek komentar ya
              <br />
              #alightmotion #amedit #preset #fyp
            </div>
          ) : (
            <div style={{ fontSize: 12.5, lineHeight: 1.4 }}>
              edit gini bisa dari hp doang??
              <br />
              [cek komentar]...banyak
            </div>
          )}
        </div>

        {/* strip pencarian */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 692,
            height: 31,
            padding: "0 12px",
            display: "flex",
            alignItems: "center",
            gap: 7,
            background: "rgba(22,22,22,0.92)",
            fontSize: 11.5,
            fontWeight: 600,
          }}
        >
          <SearchIcon size={13} color="#ffffff" />
          <span style={{ flex: 1 }}>Pencarian · edit gini bisa dari hp doang</span>
          <span style={{ fontSize: 15, opacity: 0.8 }}>›</span>
        </div>
        <div style={{ position: "absolute", left: 0, top: 691, height: 2, width: `${seek}%`, background: "#ffffff", opacity: 0.85 }} />

        {/* navigasi bawah */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 723,
            height: 57,
            padding: "7px 6px 0",
            display: "flex",
            justifyContent: "space-around",
            alignItems: "flex-start",
            background: "#000000",
          }}
        >
          <Nav path={HOME} label="Beranda" on />
          <Nav path={BAG} label="Toko" />
          <div style={{ width: 44, height: 28, borderRadius: 9, background: "linear-gradient(90deg,#25f4ee 0 22%,#ffffff 22% 78%,#fe2c55 78%)", display: "flex", alignItems: "center", justifyContent: "center", color: "#000", fontSize: 21, fontWeight: 700, marginTop: 2 }}>
            +
          </div>
          <Nav path={INBOX} label="Kotak Masuk" badge="99+" />
          <Nav path={PERSON} label="Profil" />
        </div>
        <Tap x={140} y={659} at={tapAt} />
      </div>
    </div>
  );
};
