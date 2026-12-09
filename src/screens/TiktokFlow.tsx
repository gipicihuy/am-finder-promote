import React from "react";
import { Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { Sfx } from "../components/Sfx";
import { findWord, type LineTiming } from "../timeline";
import { TiktokProfile } from "./TiktokProfile";
import { SCREEN_H, SCREEN_W } from "../components/Phone";
import { CLAMP, EASE_WIPE } from "../theme";

export const RECORDING = {
  src: "tiktok/search.mp4",
  frames: 303,
};

const STATUS_BAR = 30;

type Props = {
  hook: LineTiming;
  problem: LineTiming;
  length: number;
};

const ProfileSlide: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, 7], [0, 1], { ...CLAMP, easing: EASE_WIPE });
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - p) * SCREEN_H}px)` }}>
      {children}
    </div>
  );
};

export const TiktokFlow: React.FC<Props> = ({ hook, problem, length }) => {
  const problemOff = problem.startFrame - hook.startFrame;
  const profileAt = problemOff + (findWord(problem, "bio")?.start ?? 50) - 2;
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
        <Sfx name="pop" at={0} volume={0.28} />
        <ProfileSlide>
          <TiktokProfile />
        </ProfileSlide>
      </Sequence>
    </>
  );
};
