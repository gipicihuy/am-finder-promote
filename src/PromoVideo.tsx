import React from "react";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { Background } from "./components/Background";
import { Captions } from "./components/Captions";
import { SceneShell } from "./components/SceneShell";
import { AppDemo } from "./scenes/AppDemo";
import { Cta } from "./scenes/Cta";
import { Hook } from "./scenes/Hook";
import { Problem } from "./scenes/Problem";
import { TIMELINE, VOICE_READY, lineById } from "./timeline";

export const PromoVideo: React.FC = () => {
  const hook = lineById("hook");
  const problem = lineById("problem");
  const solution = lineById("solution");
  const scan = lineById("scan");
  const result = lineById("result");
  const cta = lineById("cta");
  const demoDuration = result.startFrame + result.durationFrames - solution.startFrame;

  return (
    <AbsoluteFill>
      <Background />

      <Sequence from={hook.startFrame} durationInFrames={hook.durationFrames} name="Hook">
        <SceneShell duration={hook.durationFrames}>
          <Hook line={hook} />
        </SceneShell>
      </Sequence>

      <Sequence from={problem.startFrame} durationInFrames={problem.durationFrames} name="Problem">
        <SceneShell duration={problem.durationFrames}>
          <Problem line={problem} />
        </SceneShell>
      </Sequence>

      <Sequence from={solution.startFrame} durationInFrames={demoDuration} name="Demo">
        <SceneShell duration={demoDuration}>
          <AppDemo l3={solution} l4={scan} l5={result} />
        </SceneShell>
      </Sequence>

      <Sequence from={cta.startFrame} durationInFrames={cta.durationFrames} name="CTA">
        <SceneShell duration={cta.durationFrames}>
          <Cta />
        </SceneShell>
      </Sequence>

      {TIMELINE.map((line) => (
        <Sequence
          key={line.id}
          from={line.startFrame}
          durationInFrames={line.durationFrames}
          name={`Caption ${line.id}`}
        >
          <Captions line={line} />
        </Sequence>
      ))}

      {VOICE_READY
        ? TIMELINE.map((line) => (
            <Audio
              key={line.id}
              src={staticFile(`voice/${line.id}.mp3`)}
              from={line.voiceFrom}
              durationInFrames={line.voiceFrames + 6}
            />
          ))
        : null}
    </AbsoluteFill>
  );
};
