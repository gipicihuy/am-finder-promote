import React from "react";
import { Audio } from "@remotion/media";
import { staticFile } from "remotion";

export type SfxName = "pop" | "click" | "tick" | "whoosh" | "success" | "finish";

type Props = {
  name: SfxName;
  at: number;
  volume?: number;
};

export const Sfx: React.FC<Props> = ({ name, at, volume = 0.6 }) => {
  return <Audio src={staticFile(`sfx/${name}.wav`)} from={Math.max(0, Math.round(at))} volume={volume} />;
};
