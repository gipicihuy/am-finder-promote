import React from "react";
import { Composition } from "remotion";
import { Fyre, FYRE_SECONDS } from "./kits/lidi/fyre/Fyre.tsx";
import { WIDTH, HEIGHT } from "./core/film/frame.ts";

const FPS = 30;

export const RemotionRoot: React.FC = () => (
  <Composition
    id="Fyre"
    component={Fyre}
    durationInFrames={Math.round(FYRE_SECONDS * FPS)}
    fps={FPS}
    width={WIDTH}
    height={HEIGHT}
  />
);
