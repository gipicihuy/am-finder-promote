import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { AmLogo } from "../components/AmLogo";
import { Sfx } from "../components/Sfx";
import { ActionButton, CheckIcon, Panel, SearchIcon, Spinner } from "../components/Ui";
import { COLORS, FONT } from "../theme";
import { findWord, type LineTiming } from "../timeline";

const LINK = "tiktok.com/@akun/video/1234567890";
const STEPS = [
  "Paste a TikTok video link",
  "AM Preset Finder scans the video, bio and comments",
  "Preset links are extracted automatically",
  "Copy the preset you need",
];
const SCANS = [
  { label: "Deskripsi", needle: "deskripsi" },
  { label: "Bio", needle: "bio" },
  { label: "Komentar", needle: "komentar" },
];
const RESULTS = [
  { badge: "5MB", title: "5MB link", url: "alight.link/a1b2c3", primary: "Open preset" },
  { badge: "XML", title: "XML Google Drive link", url: "drive.google.com/file/d/1AbC...", primary: "Get file" },
];

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const CONTENT_TOP = 770;

type Props = {
  l3: LineTiming;
  l4: LineTiming;
  l5: LineTiming;
};

const Corner: React.FC<{ corner: "tl" | "br" }> = ({ corner }) => {
  const base: React.CSSProperties = {
    position: "absolute",
    width: 44,
    height: 44,
    borderColor: COLORS.accent,
    borderStyle: "solid",
    borderWidth: 0,
  };
  if (corner === "tl") {
    return <div style={{ ...base, left: 0, top: 0, borderTopWidth: 4, borderLeftWidth: 4 }} />;
  }
  return <div style={{ ...base, right: 0, bottom: 0, borderBottomWidth: 4, borderRightWidth: 4 }} />;
};

export const AppDemo: React.FC<Props> = ({ l3, l4, l5 }) => {
  const t = useCurrentFrame();
  const { fps } = useVideoConfig();

  const off4 = l4.startFrame - l3.startFrame;
  const off5 = l5.startFrame - l3.startFrame;
  const typeFrom = findWord(l3, "tempel")?.start ?? 20;
  const typeTo = off4 - 4;
  const pressAt = off4 + 8;
  const resultAt = off5 + 6;
  const copyAt = off5 + (findWord(l5, "tinggal")?.start ?? 40) + 10;
  const scanAt = SCANS.map((s) => off4 + (findWord(l4, s.needle)?.start ?? 30) + 4);

  const typed = Math.floor(interpolate(t, [typeFrom, typeTo], [0, LINK.length], clamp));
  const caretOn = Math.floor(t / 15) % 2 === 0;
  const pressed = t >= pressAt && t < pressAt + 6;
  const searching = t >= pressAt + 6 && t < resultAt;

  const headIn = spring({ frame: t - 2, fps, config: { damping: 16, stiffness: 120 } });
  const inputIn = spring({ frame: t - 8, fps, config: { damping: 16, stiffness: 120 } });
  const btnIn = spring({ frame: t - 14, fps, config: { damping: 16, stiffness: 120 } });
  const stepsIn = spring({ frame: t - 18, fps, config: { damping: 16, stiffness: 110 } });
  const stepsOut = interpolate(t, [pressAt, pressAt + 8], [1, 0], clamp);
  const scanOpacity = Math.min(
    interpolate(t, [pressAt + 8, pressAt + 16], [0, 1], clamp),
    interpolate(t, [resultAt - 6, resultAt], [1, 0], clamp),
  );
  const activeStep = t < typeTo ? 0 : 1;

  const tickCount = Math.ceil(LINK.length / 3);

  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      {Array.from({ length: tickCount }).map((_, k) => (
        <Sfx
          key={`tick-${k}`}
          name="tick"
          at={typeFrom + (k / tickCount) * (typeTo - typeFrom)}
          volume={0.35}
        />
      ))}
      <Sfx name="click" at={pressAt} volume={0.7} />
      {scanAt.map((at, i) => (
        <Sfx key={`scan-${i}`} name="pop" at={at} volume={0.55} />
      ))}
      <Sfx name="ding" at={resultAt} volume={0.55} />
      <Sfx name="click" at={copyAt} volume={0.7} />

      <div
        style={{
          position: "absolute",
          left: 80,
          top: 100,
          width: 920,
          height: 330,
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 10,
          opacity: headIn,
          translate: `0px ${(1 - headIn) * 30}px`,
        }}
      >
        <Corner corner="tl" />
        <Corner corner="br" />
        <AmLogo size={92} />
        <div style={{ fontSize: 58, fontWeight: 700, color: COLORS.ink }}>AM Preset Finder</div>
        <div
          style={{
            fontSize: 34,
            fontWeight: 500,
            color: COLORS.muted,
            textAlign: "center",
            maxWidth: 800,
            lineHeight: 1.25,
          }}
        >
          Find Alight Motion presets from any TikTok link
        </div>
        <div style={{ fontSize: 32, fontWeight: 600, color: COLORS.accent }}>• By Givy •</div>
      </div>

      <Panel
        style={{
          position: "absolute",
          left: 80,
          top: 470,
          width: 920,
          height: 116,
          display: "flex",
          alignItems: "center",
          gap: 24,
          padding: "0 36px",
          opacity: inputIn,
          translate: `0px ${(1 - inputIn) * 30}px`,
          borderColor: typed > 0 && t < pressAt ? COLORS.accent : COLORS.border,
          borderRadius: 22,
        }}
      >
        <SearchIcon size={44} color={COLORS.muted} />
        <div
          style={{
            flex: 1,
            fontSize: 42,
            fontWeight: 500,
            color: typed > 0 ? COLORS.ink : COLORS.muted,
            whiteSpace: "nowrap",
            overflow: "hidden",
          }}
        >
          {typed > 0 ? LINK.slice(0, typed) : "Paste a TikTok video link"}
          {typed > 0 && typed < LINK.length && caretOn ? (
            <span style={{ color: COLORS.accent }}>|</span>
          ) : null}
        </div>
      </Panel>

      <div
        style={{
          position: "absolute",
          left: 80,
          top: 610,
          width: 920,
          opacity: btnIn,
          translate: `0px ${(1 - btnIn) * 30}px`,
        }}
      >
        {searching ? (
          <div
            style={{
              height: 116,
              borderRadius: 18,
              boxSizing: "border-box",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 22,
              background: COLORS.accentSoft,
              border: `2px solid ${COLORS.accent}`,
              color: COLORS.accent,
              fontSize: 50,
              fontWeight: 800,
            }}
          >
            <Spinner size={52} />
            Searching
          </div>
        ) : (
          <ActionButton label="Search" variant="accent" height={116} fontSize={52} pressed={pressed} />
        )}
      </div>

      <div
        style={{
          position: "absolute",
          left: 80,
          top: CONTENT_TOP,
          width: 920,
          opacity: stepsIn * stepsOut,
        }}
      >
        <Panel style={{ padding: "36px 44px" }}>
          <div
            style={{
              fontSize: 30,
              fontWeight: 800,
              color: COLORS.accent,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              marginBottom: 22,
            }}
          >
            Step by step
          </div>
          {STEPS.map((step, i) => (
            <div key={step} style={{ display: "flex", alignItems: "center", gap: 26, height: 102 }}>
              <div
                style={{
                  width: 58,
                  height: 58,
                  borderRadius: 29,
                  boxSizing: "border-box",
                  background: COLORS.accentSoft,
                  border: `2px solid ${COLORS.accent}`,
                  color: COLORS.accent,
                  fontSize: 32,
                  fontWeight: 800,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                {i + 1}
              </div>
              <div
                style={{
                  fontSize: 38,
                  fontWeight: i === activeStep ? 700 : 500,
                  color: i === activeStep ? COLORS.ink : COLORS.muted,
                  lineHeight: 1.2,
                }}
              >
                {step}
              </div>
            </div>
          ))}
        </Panel>
      </div>

      <div
        style={{
          position: "absolute",
          left: 80,
          top: CONTENT_TOP,
          width: 920,
          opacity: scanOpacity,
        }}
      >
        <Panel style={{ padding: "36px 44px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 22, height: 84 }}>
            <Spinner size={50} />
            <div style={{ fontSize: 46, fontWeight: 800, color: COLORS.accent }}>Searching</div>
          </div>
          {SCANS.map((scan, i) => {
            const done = t >= scanAt[i];
            const pop = spring({ frame: t - scanAt[i], fps, config: { damping: 9, stiffness: 200 } });
            return (
              <div
                key={scan.label}
                style={{
                  marginTop: 18,
                  height: 100,
                  borderRadius: 20,
                  boxSizing: "border-box",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "0 32px",
                  background: done ? COLORS.accentSoft : COLORS.surface2,
                  border: `2px solid ${done ? COLORS.accent : COLORS.border}`,
                }}
              >
                <div
                  style={{
                    fontSize: 46,
                    fontWeight: 700,
                    color: done ? COLORS.ink : COLORS.muted,
                  }}
                >
                  {scan.label}
                </div>
                {done ? (
                  <div
                    style={{
                      width: 60,
                      height: 60,
                      borderRadius: 30,
                      background: COLORS.accent,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      scale: String(0.3 + 0.7 * pop),
                    }}
                  >
                    <CheckIcon size={36} color={COLORS.accentInk} />
                  </div>
                ) : (
                  <div
                    style={{
                      width: 60,
                      height: 60,
                      borderRadius: 30,
                      boxSizing: "border-box",
                      border: `3px solid ${COLORS.border}`,
                    }}
                  />
                )}
              </div>
            );
          })}
        </Panel>
      </div>

      {RESULTS.map((row, i) => {
        const at = resultAt + i * 8;
        const pop = spring({ frame: t - at, fps, config: { damping: 15, stiffness: 130 } });
        const copied = i === 0 && t >= copyAt;
        return (
          <Panel
            key={row.badge}
            style={{
              position: "absolute",
              left: 80,
              top: CONTENT_TOP + i * 308,
              width: 920,
              height: 290,
              padding: "30px 40px",
              opacity: pop,
              translate: `0px ${(1 - pop) * 60}px`,
              borderColor: copied ? COLORS.accent : COLORS.border,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 22, height: 60 }}>
              <div
                style={{
                  padding: "6px 22px",
                  borderRadius: 14,
                  background: COLORS.accentSoft,
                  border: `2px solid ${COLORS.accent}`,
                  color: COLORS.accent,
                  fontSize: 32,
                  fontWeight: 800,
                }}
              >
                {row.badge}
              </div>
              <div style={{ fontSize: 44, fontWeight: 700, color: COLORS.ink }}>{row.title}</div>
            </div>
            <div style={{ marginTop: 14, height: 46, fontSize: 36, fontWeight: 500, color: COLORS.muted }}>
              {row.url}
            </div>
            <div style={{ marginTop: 16, display: "flex", gap: 20 }}>
              <ActionButton
                label={copied ? "Copied" : "Copy link"}
                variant={copied ? "done" : "outline"}
                height={88}
                fontSize={40}
                style={{ flex: 1 }}
                icon={copied ? <CheckIcon size={40} color={COLORS.accentInk} /> : undefined}
              />
              <ActionButton label={row.primary} variant="accent" height={88} fontSize={40} style={{ flex: 1 }} />
            </div>
          </Panel>
        );
      })}
    </AbsoluteFill>
  );
};
