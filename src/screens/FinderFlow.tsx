import React from "react";
import { useCurrentFrame } from "remotion";
import { Keyboard } from "../components/Keyboard";
import { Sfx } from "../components/Sfx";
import { Tap } from "../components/Tap";
import { findWord, type LineTiming } from "../timeline";
import { FinderPage, LINK } from "./FinderPage";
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
};

export const FinderFlow: React.FC<Props> = ({ paste, scan, result }) => {
  const t = useCurrentFrame();
  const scanOff = scan.startFrame - paste.startFrame;
  const resultOff = result.startFrame - paste.startFrame;
  const clipTapAt = (findWord(paste, "tempel")?.start ?? 20) + 4;
  const pressAt = scanOff + 6;
  const doneAt = SOURCES.map((s) => scanOff + (findWord(scan, s.needle)?.start ?? 30) + 6);
  const resultAt = resultOff + 4;
  const copyAt = resultOff + (findWord(result, "tinggal")?.start ?? 40) + 8;

  const typed = t >= clipTapAt + 3;
  const keyboard = t < pressAt;
  const kbSlide = Math.min(1, Math.max(0, t / 10), 1 - Math.max(0, Math.min(1, (t - pressAt) / 8)));
  const kbEase = 1 - Math.pow(1 - kbSlide, 3);
  const busy = t >= pressAt + 3 && t < resultAt;

  return (
    <>
      <Sfx name="click" at={clipTapAt} volume={0.6} />
      <Sfx name="click" at={pressAt} volume={0.7} />
      <FinderPage typed={typed} focused={keyboard} busy={busy} pressed={t >= pressAt && t < pressAt + 3} />
      {t < pressAt + 8 ? (
        <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - kbEase) * 120}px)`, opacity: kbEase }}>
          <Keyboard clip={typed ? undefined : LINK} />
        </div>
      ) : null}
      {t >= pressAt && t < resultAt ? <FinderScan sources={SOURCES} doneAt={doneAt} startAt={pressAt + 4} endAt={resultAt} /> : null}
      {t >= resultAt ? <FinderResults at={resultAt} copyAt={copyAt} /> : null}
      <Tap x={135} y={534} at={clipTapAt} />
      <Tap x={305} y={305} at={pressAt} />
    </>
  );
};
