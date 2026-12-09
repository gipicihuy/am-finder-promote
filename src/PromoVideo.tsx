import React from "react";
import { AbsoluteFill, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { CameraMotionBlur } from "@remotion/motion-blur";
import { Captions } from "./components/Captions";
import { Chips } from "./components/Chips";
import { PHONE_H, PHONE_TOP, PHONE_W, Phone } from "./components/Phone";
import { HEADER_LEAD, HEADER_TAIL, StepHeader } from "./components/StepHeader";
import { Sfx } from "./components/Sfx";
import { CHIPS } from "./chips";
import { Cta } from "./scenes/Cta";
import { FinderFlow } from "./screens/FinderFlow";
import { TiktokFlow } from "./screens/TiktokFlow";
import { STEPS, stepOfLine } from "./steps";
import { CLAMP, EASE_CAMERA, EASE_WIPE, HEIGHT, STAGE, TONE, WIDTH } from "./theme";
import { TIMELINE, VOICE_READY, findWord, lineById } from "./timeline";

const hook = lineById("hook");
const problem = lineById("problem");
const solution = lineById("solution");
const scan = lineById("scan");
const result = lineById("result");
const doneStep = STEPS[STEPS.length - 1];

const EXIT = 14;
const CUT_AT = solution.startFrame + (findWord(solution, "santai")?.start ?? 6);
const PASTE_ZOOM_AT = solution.startFrame + (findWord(solution, "tempel")?.start ?? 16);
const COPY_ZOOM_AT = result.startFrame + (findWord(result, "muncul")?.start ?? 18);

const FULL_SCALE = Math.max(WIDTH / (PHONE_W - 20), HEIGHT / (PHONE_H - 20));
const PHONE_CENTER_Y = PHONE_TOP + PHONE_H / 2;
const FULL_OFFSET_Y = HEIGHT / 2 - PHONE_CENTER_Y;

const FilmGrain: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <svg
      width={WIDTH}
      height={HEIGHT}
      style={{ position: "absolute", inset: 0, opacity: 0.032, pointerEvents: "none", mixBlendMode: "overlay" }}
    >
      <filter id={`grain-${frame % 4}`}>
        <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="2" seed={frame % 24} stitchTiles="stitch" />
      </filter>
      <rect width={WIDTH} height={HEIGHT} filter={`url(#grain-${frame % 4})`} />
    </svg>
  );
};

const PhoneStage: React.FC = () => {
  const frame = useCurrentFrame();

  const pullBack = interpolate(frame, [problem.startFrame - 6, problem.startFrame + 14], [0, 1], {
    ...CLAMP,
    easing: EASE_CAMERA,
  });
  const pasteZoom = interpolate(
    frame,
    [PASTE_ZOOM_AT - 4, PASTE_ZOOM_AT + 12, scan.startFrame - 2, scan.startFrame + 12],
    [0, 1, 1, 0],
    { ...CLAMP, easing: EASE_CAMERA },
  );
  const copyZoom = interpolate(
    frame,
    [COPY_ZOOM_AT - 4, COPY_ZOOM_AT + 12, doneStep.start - 4, doneStep.start + 4],
    [0, 1, 1, 0],
    { ...CLAMP, easing: EASE_CAMERA },
  );
  const exitP = interpolate(frame, [doneStep.start, doneStep.start + EXIT], [0, 1], {
    ...CLAMP,
    easing: EASE_WIPE,
  });

  const fullBleed = frame < problem.startFrame - 4;
  const camScale =
    (1 + (FULL_SCALE - 1) * (1 - pullBack)) *
    (1 + 0.34 * pasteZoom) *
    (1 + 0.38 * copyZoom) *
    (1 - 0.08 * exitP);
  const camX = -115 * copyZoom - 1180 * exitP;
  const camY = FULL_OFFSET_Y * (1 - pullBack) + 105 * pasteZoom + 36 * copyZoom + 60 * exitP;
  const camRot = -6 * exitP;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        transformOrigin: `${WIDTH / 2}px ${PHONE_CENTER_Y}px`,
        transform: `translate(${camX}px, ${camY}px) scale(${camScale}) rotate(${camRot}deg)`,
      }}
    >
      <Phone fullBleed={fullBleed} time="11.23">
        <Sequence from={hook.startFrame} durationInFrames={CUT_AT - hook.startFrame}>
          <TiktokFlow hook={hook} problem={problem} length={CUT_AT - hook.startFrame} />
        </Sequence>
        <Sequence from={CUT_AT} durationInFrames={doneStep.start + EXIT - CUT_AT}>
          <Sfx name="whoosh" at={0} volume={0.35} />
          <FinderFlow paste={solution} scan={scan} result={result} startFrame={CUT_AT} />
        </Sequence>
      </Phone>
    </div>
  );
};

export const PromoVideo: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: STAGE.canvas }}>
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
      <CameraMotionBlur shutterAngle={140} samples={4}>
        <PhoneStage />
      </CameraMotionBlur>
    </Sequence>

    <Sequence from={doneStep.start} durationInFrames={doneStep.end - doneStep.start} name="Closing">
      <Cta />
    </Sequence>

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

    <FilmGrain />
  </AbsoluteFill>
);
