import React from "react";
import { AbsoluteFill, Easing, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { Captions } from "./components/Captions";
import { Chips } from "./components/Chips";
import { Phone } from "./components/Phone";
import { Progress } from "./components/Progress";
import { HEADER_LEAD, HEADER_TAIL, StepHeader } from "./components/StepHeader";
import { Fade } from "./components/Fade";
import { Sfx } from "./components/Sfx";
import { CHIPS } from "./chips";
import { Cta } from "./scenes/Cta";
import { FinderFlow } from "./screens/FinderFlow";
import { TiktokFlow } from "./screens/TiktokFlow";
import { STEPS, stepOfLine } from "./steps";
import { CLAMP, EASE_IO, POP, STAGE, TONE } from "./theme";
import { TIMELINE, VOICE_READY, lineById } from "./timeline";

const hook = lineById("hook");
const problem = lineById("problem");
const solution = lineById("solution");
const scan = lineById("scan");
const result = lineById("result");
const doneStep = STEPS[STEPS.length - 1];

const OVERLAP = 18;
// HP bertahan sebentar di awal tahap penutup lalu memudar, supaya pindah ke CTA tidak terpotong
const EXIT = 16;

const PhoneStage: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: POP });
  const mix = interpolate(frame, [solution.startFrame, solution.startFrame + OVERLAP + 10], [0, 1], {
    ...CLAMP,
    easing: Easing.inOut(Easing.cubic),
  });
  const out = EASE_IO(interpolate(frame, [doneStep.start, doneStep.start + EXIT], [0, 1], CLAMP));
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        opacity: 1 - out,
        transform: `translateY(${(1 - enter) * 40 - out * 36}px) scale(${(0.96 + 0.04 * enter) * (1 - 0.05 * out)})`,
      }}
    >
    <Phone mix={mix} time="11.23">
      <Sequence from={hook.startFrame} durationInFrames={solution.startFrame - hook.startFrame + OVERLAP}>
        <TiktokFlow hook={hook} problem={problem} length={solution.startFrame - hook.startFrame + OVERLAP} />
      </Sequence>
      <Sequence from={solution.startFrame} durationInFrames={doneStep.start - solution.startFrame + EXIT}>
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
  <AbsoluteFill style={{ backgroundColor: STAGE.canvas }}>
    {/* titik-titik latar sama seperti body::before di tema terang situs */}
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 0,
        height: 640,
        backgroundImage: `radial-gradient(circle at 1.5px 1.5px, ${STAGE.dot} 1.3px, transparent 1.8px)`,
        backgroundSize: "30px 30px",
        WebkitMaskImage: "linear-gradient(to bottom, #000 0%, #000 15%, transparent 100%)",
      }}
    />

    {STEPS.map((step, i) => {
      const lead = i === 0 ? 0 : HEADER_LEAD;
      const tail = i === STEPS.length - 1 ? 0 : HEADER_TAIL;
      return (
        <React.Fragment key={step.id}>
          <Sequence from={step.start - lead} durationInFrames={step.end - step.start + lead + tail} name={`${step.pill} header`}>
            <StepHeader step={step} lead={lead} tail={tail} />
          </Sequence>
          <Sequence from={step.start} durationInFrames={step.end - step.start} name={`${step.pill} chips`}>
            <Chips chips={CHIPS[step.id]} len={step.end - step.start} />
          </Sequence>
        </React.Fragment>
      );
    })}

    <Sequence from={0} durationInFrames={doneStep.start + EXIT} name="Phone">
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
