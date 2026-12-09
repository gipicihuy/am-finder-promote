import React from "react";
import { AbsoluteFill, Easing, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { Captions } from "./components/Captions";
import { Chips } from "./components/Chips";
import { Phone } from "./components/Phone";
import { Progress } from "./components/Progress";
import { StepHeader } from "./components/StepHeader";
import { Fade } from "./components/Fade";
import { Sfx } from "./components/Sfx";
import { CHIPS } from "./chips";
import { Cta } from "./scenes/Cta";
import { FinderFlow } from "./screens/FinderFlow";
import { TiktokFlow } from "./screens/TiktokFlow";
import { STEPS, stepOfLine } from "./steps";
import { CLAMP, COLORS, POP, TONE } from "./theme";
import { TIMELINE, VOICE_READY, lineById } from "./timeline";

const hook = lineById("hook");
const problem = lineById("problem");
const solution = lineById("solution");
const scan = lineById("scan");
const result = lineById("result");
const doneStep = STEPS[STEPS.length - 1];

const OVERLAP = 16;

const PhoneStage: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: POP });
  const mix = interpolate(frame, [solution.startFrame, solution.startFrame + OVERLAP + 10], [0, 1], {
    ...CLAMP,
    easing: Easing.inOut(Easing.cubic),
  });
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - enter) * 40}px) scale(${0.96 + 0.04 * enter})` }}>
    <Phone mix={mix}>
      <Sequence from={hook.startFrame} durationInFrames={solution.startFrame - hook.startFrame + OVERLAP}>
        <TiktokFlow hook={hook} problem={problem} />
      </Sequence>
      <Sequence from={solution.startFrame} durationInFrames={doneStep.start - solution.startFrame}>
        <Sfx name="whoosh" at={0} volume={0.3} />
        <Fade fadeIn={OVERLAP} rise={14}>
          <FinderFlow paste={solution} scan={scan} result={result} />
        </Fade>
      </Sequence>
    </Phone>
    </div>
  );
};

export const PromoVideo: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: COLORS.canvas }}>
    {STEPS.map((step) => (
      <Sequence key={step.id} from={step.start} durationInFrames={step.end - step.start} name={step.pill}>
        <StepHeader step={step} />
        <Chips chips={CHIPS[step.id]} />
      </Sequence>
    ))}

    <Sequence from={0} durationInFrames={doneStep.start} name="Phone">
      <PhoneStage />
    </Sequence>

    <Sequence from={doneStep.start} durationInFrames={doneStep.end - doneStep.start} name="Closing">
      <Cta />
    </Sequence>

    <Progress />

    {TIMELINE.map((line) => (
      <Sequence key={line.id} from={line.startFrame} durationInFrames={line.durationFrames} name={`Caption ${line.id}`}>
        <Captions line={line} color={TONE[stepOfLine(line.id).tone]} />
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
