import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Sfx } from "../components/Sfx";
import { Tap } from "../components/Tap";
import { Glyph } from "../components/Ui";
import { BTN_SHADOW, CLAMP, COLORS, FONT, POP } from "../theme";
import { COPY, DOWNLOAD, EYE, HEART_O, NOTE, OPEN } from "./icons";
import { Ornament } from "./FinderPage";

const Stat: React.FC<{ icon: React.ReactNode; label: string; value: string }> = ({ icon, label, value }) => (
  <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 10 }}>
    <div style={{ width: 36, height: 36, borderRadius: 18, background: COLORS.surface2, display: "flex", alignItems: "center", justifyContent: "center" }}>{icon}</div>
    <div>
      <div style={{ fontSize: 9.5, letterSpacing: "0.14em", color: COLORS.muted, fontWeight: 600 }}>{label}</div>
      <div style={{ fontSize: 19, fontWeight: 800, letterSpacing: "-0.01em" }}>{value}</div>
    </div>
  </div>
);

const Badge: React.FC<{ label: string }> = ({ label }) => (
  <span
    style={{
      padding: "3px 9px",
      borderRadius: 6,
      border: "1px solid rgba(5, 250, 168, 0.45)",
      background: COLORS.accentSoft,
      color: COLORS.accent,
      fontSize: 10.5,
      letterSpacing: "0.04em",
      fontWeight: 800,
    }}
  >
    {label}
  </span>
);

const Thumb: React.FC<{ xml?: boolean }> = ({ xml }) =>
  xml ? (
    <div style={{ width: 62, height: 84, borderRadius: 7, background: COLORS.surface2, position: "relative", flexShrink: 0 }}>
      {[
        { l: 12, t: 16, b: "borderTop", r: "borderLeft" },
        { l: 38, t: 16, b: "borderTop", r: "borderRight" },
        { l: 12, t: 60, b: "borderBottom", r: "borderLeft" },
        { l: 38, t: 60, b: "borderBottom", r: "borderRight" },
      ].map((c) => (
        <div key={`${c.l}${c.t}`} style={{ position: "absolute", left: c.l, top: c.t, width: 12, height: 8, [c.b]: `2px solid ${COLORS.accent}`, [c.r]: `2px solid ${COLORS.accent}` }} />
      ))}
      <div style={{ position: "absolute", left: 0, right: 0, top: 34, textAlign: "center", fontSize: 11, fontWeight: 800 }}>9:16</div>
    </div>
  ) : (
    <div style={{ width: 62, height: 84, borderRadius: 7, overflow: "hidden", flexShrink: 0 }}>
      <div style={{ height: 42, background: "linear-gradient(135deg,#5a5f78,#8d93ad)" }} />
      <div style={{ height: 42, background: "linear-gradient(135deg,#8a6a58,#c9a58d)" }} />
    </div>
  );

const Card: React.FC<{
  top: number;
  p: number;
  xml?: boolean;
  badge: string;
  meta?: string;
  url: string;
  action: string;
  actionIcon: string;
  copied?: boolean;
}> = ({ top, p, xml, badge, meta, url, action, actionIcon, copied }) => (
  <div
    style={{
      position: "absolute",
      left: 12,
      right: 12,
      top,
      height: 192,
      boxSizing: "border-box",
      padding: 14,
      borderRadius: 14,
      background: COLORS.surface,
      border: `1.5px solid ${copied ? COLORS.accent : COLORS.border}`,
      opacity: Math.min(1, p * 1.6),
      transform: `translateY(${(1 - p) * 30}px) scale(${0.95 + 0.05 * p})`,
    }}
  >
    <div style={{ display: "flex", gap: 12 }}>
      <Thumb xml={xml} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 14, fontWeight: 800 }}>#101 @preset.kece</div>
        <div style={{ marginTop: 6, display: "flex", alignItems: "center", gap: 8, fontSize: 11.5 }}>
          <Badge label={badge} />
          <span style={{ color: COLORS.textSoft }}>{meta ?? "dari akun ini"}</span>
        </div>
        <div style={{ marginTop: 8, fontSize: 10.5, color: COLORS.muted }}>@akun.edit (balasan)</div>
      </div>
    </div>
    <div
      style={{
        marginTop: 10,
        height: 33,
        boxSizing: "border-box",
        borderRadius: 8,
        border: `1px solid ${copied ? COLORS.accent : COLORS.border}`,
        background: COLORS.canvas,
        display: "flex",
        alignItems: "center",
        padding: "0 4px 0 10px",
        fontFamily: "ui-monospace, Menlo, monospace",
        fontSize: 10.5,
        color: COLORS.textSoft,
        whiteSpace: "nowrap",
        overflow: "hidden",
      }}
    >
      <span style={{ flex: 1, overflow: "hidden" }}>{url}</span>
      <div
        style={{
          width: 27,
          height: 25,
          borderRadius: 6,
          background: copied ? COLORS.accent : COLORS.surface3,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Glyph path={COPY} size={14} color={copied ? COLORS.accentInk : COLORS.ink} />
      </div>
    </div>
    <div
      style={{
        marginTop: 10,
        height: 38,
        borderRadius: 9,
        background: COLORS.accent,
        color: COLORS.accentInk,
        boxShadow: BTN_SHADOW,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        fontSize: 13.5,
        fontWeight: 800,
      }}
    >
      <Glyph path={actionIcon} size={16} color={COLORS.accentInk} />
      {action}
    </div>
  </div>
);

type Props = {
  at: number;
  copyAt: number;
};

export const FinderResults: React.FC<Props> = ({ at, copyAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const copied = frame >= copyAt + 2;
  const toast = interpolate(frame, [copyAt + 2, copyAt + 8, copyAt + 40, copyAt + 50], [0, 1, 1, 0], CLAMP);
  const layer = interpolate(frame, [at, at + 10], [0, 1], CLAMP);
  const pop = (i: number) => Math.max(0, spring({ frame: frame - (at + 4 + i * 6), fps, config: POP }));

  return (
    <div style={{ position: "absolute", inset: 0, background: COLORS.canvas, fontFamily: FONT, color: COLORS.ink, opacity: layer }}>
      <Sfx name="success" at={at} volume={0.5} />
      <Sfx name="click" at={copyAt} volume={0.6} />

      <div style={{ position: "absolute", left: 14, right: 14, top: 44, display: "flex", opacity: pop(0), transform: `translateY(${(1 - pop(0)) * 16}px)` }}>
        <Stat icon={<Glyph path={EYE} size={19} color={COLORS.ink} />} label="DITONTON" value="576.3 K" />
        <Stat icon={<Glyph path={HEART_O} size={17} color={COLORS.ink} />} label="SUKA" value="85.3 K" />
      </div>
      <div style={{ position: "absolute", left: 14, right: 14, top: 96, height: 1, background: COLORS.border }} />

      <div style={{ position: "absolute", left: 14, right: 14, top: 108, height: 50, display: "flex", alignItems: "center", gap: 11, opacity: pop(1), transform: `translateY(${(1 - pop(1)) * 16}px)` }}>
        <div style={{ width: 46, height: 46, borderRadius: 8, background: "linear-gradient(135deg,#f6b8d4,#c5d8ff)", position: "relative", flexShrink: 0 }}>
          <div style={{ position: "absolute", right: -5, bottom: -5, width: 19, height: 19, borderRadius: 10, background: COLORS.accent, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Glyph path={NOTE} size={11} color={COLORS.accentInk} />
          </div>
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13.5, fontWeight: 800, whiteSpace: "nowrap" }}>original sound - akun.edit</div>
          <div style={{ marginTop: 3, display: "flex", gap: 6, alignItems: "center", fontSize: 10.5, color: COLORS.muted }}>
            Pemilik suara
            <Badge label="MP3" />
          </div>
        </div>
        <div style={{ width: 38, height: 38, borderRadius: 9, background: COLORS.accent, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: BTN_SHADOW }}>
          <Glyph path={DOWNLOAD} size={18} color={COLORS.accentInk} />
        </div>
      </div>

      <div style={{ position: "absolute", left: 14, top: 178, display: "flex", alignItems: "center", gap: 9, fontSize: 24, fontWeight: 700, letterSpacing: "-0.035em", opacity: pop(1) }}>
        <Ornament />
        Link preset
        <span style={{ padding: "1px 11px", borderRadius: 8, border: "1px solid rgba(5,250,168,0.45)", background: COLORS.accentSoft, color: COLORS.accent, fontSize: 18 }}>2</span>
      </div>

      <Card top={232} p={pop(2)} badge="5MB" url="https://alight.link/a1b2c3d4e5" action="Buka" actionIcon={OPEN} copied={copied} />
      <Card top={434} p={pop(3)} xml badge="XML" meta="103.0 KB · dari akun ini" url="https://drive.google.com/file/d/1AbCdEf..." action="Ambil file" actionIcon={DOWNLOAD} />

      <Tap x={316} y={341} at={copyAt} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 676, display: "flex", justifyContent: "center", opacity: toast, transform: `translateY(${(1 - toast) * 10}px)` }}>
        <span style={{ padding: "9px 20px", borderRadius: 20, background: "#303134", color: "#ffffff", fontSize: 13, fontWeight: 500 }}>
          Link disalin
        </span>
      </div>
    </div>
  );
};
