import type { Tone } from "./theme";
import { lineById, type LineTiming } from "./timeline";

export type Step = {
  id: string;
  pill: string;
  title: string;
  tone: Tone;
  first: LineTiming;
  last: LineTiming;
  start: number;
  end: number;
};

const make = (
  id: string,
  pill: string,
  title: string,
  tone: Tone,
  firstId: string,
  lastId: string,
): Step => {
  const first = lineById(firstId);
  const last = lineById(lastId);
  return {
    id,
    pill,
    title,
    tone,
    first,
    last,
    start: first.startFrame,
    end: last.startFrame + last.durationFrames,
  };
};

export const STEPS: Step[] = [
  make("problem", "Masalah", "Link preset nggak ada", "danger", "hook", "problem"),
  make("paste", "Langkah 1", "Tempel link video", "accent", "solution", "solution"),
  make("scan", "Langkah 2", "Dipindai otomatis", "accent", "scan", "scan"),
  make("copy", "Langkah 3", "Salin link preset", "accent", "result", "result"),
  make("done", "Selesai", "", "accent", "cta", "cta"),
];

export const stepOfLine = (id: string): Step => {
  const start = lineById(id).startFrame;
  return STEPS.find((step) => start >= step.start && start < step.end) ?? STEPS[STEPS.length - 1];
};
