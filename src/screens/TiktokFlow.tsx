import React from "react";
import { Easing, Sequence, interpolate, useCurrentFrame } from "remotion";
import { Fade } from "../components/Fade";
import { findWord, type LineTiming } from "../timeline";
import { CLAMP } from "../theme";
import { TiktokComments } from "./TiktokComments";
import { TiktokProfile } from "./TiktokProfile";
import { TiktokVideo } from "./TiktokVideo";

type Props = {
  hook: LineTiming;
  problem: LineTiming;
};

const SHEET_FRAMES = 18;

export const TiktokFlow: React.FC<Props> = ({ hook, problem }) => {
  const frame = useCurrentFrame();
  const problemOff = problem.startFrame - hook.startFrame;
  const tapAt = findWord(hook, "link-nya")?.start ?? 40;
  const sheetAt = problemOff + 2;
  const profileAt = problemOff + (findWord(problem, "bio")?.start ?? 50) - 2;

  const sheet = interpolate(frame, [sheetAt, sheetAt + SHEET_FRAMES], [0, 1], {
    ...CLAMP,
    easing: Easing.out(Easing.cubic),
  });

  return (
    <>
      <TiktokVideo tapAt={tapAt} sheet={sheet} frame={frame} />
      <TiktokComments sheet={sheet} frame={Math.max(0, frame - sheetAt)} />
      <Sequence from={profileAt}>
        <Fade fadeIn={10} rise={0}>
          <TiktokProfile />
        </Fade>
      </Sequence>
    </>
  );
};
