import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { Keyboard, unevenTypingCount } from "../components/Keyboard";
import { Sfx } from "../components/Sfx";
import { Tap } from "../components/Tap";
import { CLAMP, EASE_FAST } from "../theme";
import { findWord, type LineTiming } from "../timeline";
import { FinderPage, LINK, SCROLL_ON_SEARCH, SEARCH_BTN_CENTER } from "./FinderPage";
import { FinderResults } from "./FinderResults";
import { FinderScan, type Source } from "./FinderScan";

const SOURCES: (Source & { needle: string })[] = [
  { label: "Deskripsi", needle: "deskripsi", found: 0 },
  { label: "Bio", needle: "bio", found: 0 },
  { label: "Komentar", needle: "komentar", found: 2 },
];

type Props = {
  paste: LineTiming;
  scan: LineTiming;
  result: LineTiming;
  startFrame?: number;
};

export const FinderFlow: React.FC<Props> = ({ paste, scan, result, startFrame }) => {
  const t = useCurrentFrame();
  const base = startFrame ?? paste.startFrame;
  const shift = base - paste.startFrame;
  const scanOff = scan.startFrame - base;
  const resultOff = result.startFrame - base;
  const clipTapAt = Math.max(4, (findWord(paste, "tempel")?.start ?? 20) + 4 - shift);
  const pressAt = scanOff + 6;
  const doneAt = SOURCES.map((s) => scanOff + (findWord(scan, s.needle)?.start ?? 30) + 6);
  const resultAt = resultOff + 4;
  const copyAt = resultOff + (findWord(result, "tinggal")?.start ?? 40) + 8;

  const typed = t >= clipTapAt + 3;
  const keys = "amf";
  const keyIdx = unevenTypingCount(t, 1, keys);
  const activeKey = !typed && t < clipTapAt - 3 && keyIdx < keys.length ? keys[keyIdx] : undefined;
  const keyboard = t < pressAt;
  const kbSlide = Math.min(1, Math.max(0, t / 8), 1 - Math.max(0, Math.min(1, (t - pressAt) / 7)));
  const kbEase = EASE_FAST(kbSlide);
  const busy = t >= pressAt + 3 && t < resultAt;
  const scrollY = interpolate(t, [pressAt + 2, pressAt + 14], [0, SCROLL_ON_SEARCH], { ...CLAMP, easing: EASE_FAST });

  return (
    <>
      <Sfx name="click" at={clipTapAt} volume={0.6} />
      <Sfx name="click" at={pressAt} volume={0.7} />
      <FinderPage typed={typed} focused={keyboard} busy={busy} pressed={t >= pressAt && t < pressAt + 3} scrollY={scrollY} />
      {t < pressAt + 8 ? (
        <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - kbEase) * 120}px)`, opacity: kbEase }}>
          <Keyboard clip={typed ? undefined : LINK} active={activeKey} />
        </div>
      ) : null}
      {t >= pressAt && t < resultAt ? <FinderScan sources={SOURCES} doneAt={doneAt} startAt={pressAt + 4} endAt={resultAt} /> : null}
      {t >= resultAt ? <FinderResults at={resultAt} copyAt={copyAt} /> : null}
      <Tap x={135} y={534} at={clipTapAt} />
      <Tap x={SEARCH_BTN_CENTER.x} y={SEARCH_BTN_CENTER.y} at={pressAt} />
    </>
  );
};
