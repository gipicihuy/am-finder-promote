import React from "react";
import { Sequence } from "remotion";
import { findWord, type LineTiming } from "../timeline";
import { TiktokComments } from "./TiktokComments";
import { TiktokProfile } from "./TiktokProfile";
import { TiktokVideo } from "./TiktokVideo";

type Props = {
  hook: LineTiming;
  problem: LineTiming;
};

export const TiktokFlow: React.FC<Props> = ({ hook, problem }) => {
  const problemOff = problem.startFrame - hook.startFrame;
  const tapAt = findWord(hook, "link-nya")?.start ?? 40;
  const sheetAt = problemOff + 2;
  const profileAt = problemOff + (findWord(problem, "bio")?.start ?? 50) - 2;

  return (
    <>
      <TiktokVideo tapAt={tapAt} />
      <Sequence from={sheetAt}>
        <TiktokComments at={0} />
      </Sequence>
      <Sequence from={profileAt}>
        <TiktokProfile />
      </Sequence>
    </>
  );
};
