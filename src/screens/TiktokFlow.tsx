import React from "react";
import { Sequence, staticFile } from "remotion";
import { Video } from "@remotion/media";
import { Fade } from "../components/Fade";
import { findWord, type LineTiming } from "../timeline";
import { TiktokProfile } from "./TiktokProfile";
import { SCREEN_H, SCREEN_W } from "../components/Phone";

// Rekaman layar TikTok sungguhan (cari "dulu something sekarang nothing", buka komentar, scroll
// orang yang minta preset). Sumber aslinya 576x1280 di 60fps, di sini sudah dikonversi ke 30fps
// dan dibuang suaranya, karena narasi yang dipakai.
export const RECORDING = {
  src: "tiktok/search.mp4",
  frames: 303,
};

// Baris status rekaman (jam, baterai) setinggi ini tertutup. Yang terlihat di HP adalah status bar milik Phone.
const STATUS_BAR = 30;

type Props = {
  hook: LineTiming;
  problem: LineTiming;
  // total frame yang tersedia untuk adegan TikTok (sampai HP pindah ke AM Finder)
  length: number;
};

export const TiktokFlow: React.FC<Props> = ({ hook, problem, length }) => {
  const problemOff = problem.startFrame - hook.startFrame;
  const profileAt = problemOff + (findWord(problem, "bio")?.start ?? 50) - 2;
  // Rekaman dipercepat atau diperlambat sedikit supaya habisnya pas dengan akhir narasi
  // (durasi narasi bisa beda sedikit tiap render, tergantung suara yang dipilih)
  const rate = Math.min(1.6, Math.max(0.75, RECORDING.frames / length));

  return (
    <>
      <Video
        src={staticFile(RECORDING.src)}
        muted
        loop
        playbackRate={rate}
        objectFit="fill"
        style={{ position: "absolute", left: 0, top: 0, width: SCREEN_W, height: SCREEN_H }}
      />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: STATUS_BAR, background: "#000000", zIndex: 30 }} />
      <Sequence from={profileAt}>
        <Fade fadeIn={10} rise={0}>
          <TiktokProfile />
        </Fade>
      </Sequence>
    </>
  );
};
