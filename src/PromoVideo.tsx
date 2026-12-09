import React from "react";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { Captions } from "./components/Captions";
import { Chips } from "./components/Chips";
import { Phone } from "./components/Phone";
import { Progress } from "./components/Progress";
import { StepHeader } from "./components/StepHeader";
import { WIPE_FRAMES, WIPE_SWAP, Wipe } from "./components/Wipe";
import { CHIPS } from "./chips";
import { Cta } from "./scenes/Cta";
import { FinderFlow } from "./screens/FinderFlow";
import { TiktokFlow } from "./screens/TiktokFlow";
import { STEPS, stepOfLine } from "./steps";
import { COLORS, TONE } from "./theme";
import { TIMELINE, VOICE_READY, lineById } from "./timeline";

const hook = lineById("hook");
const problem = lineById("problem");
const solution = lineById("solution");
const scan = lineById("scan");
const result = lineById("result");
const doneStep = STEPS[STEPS.length - 1];

const PhoneStage: React.FC = () => {
  const frame = useCurrentFrame();
  const tone = frame < solution.startFrame ? "danger" : "accent";
  return (
    <Phone tone={tone}>
      <Sequence from={hook.startFrame} durationInFrames={solution.startFrame - hook.startFrame}>
        <TiktokFlow hook={hook} problem={problem} />
      </Sequence>
      <Sequence from={solution.startFrame} durationInFrames={doneStep.start - solution.startFrame}>
        <FinderFlow paste={solution} scan={scan} result={result} />
      </Sequence>
    </Phone>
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

    <Sequence from={solution.startFrame - WIPE_SWAP} durationInFrames={WIPE_FRAMES} name="Wipe">
      <Wipe />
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
