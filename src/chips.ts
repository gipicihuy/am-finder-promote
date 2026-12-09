import type { ChipSpec } from "./components/Chips";
import { STEPS, type Step } from "./steps";
import { findWord, lineById, type LineTiming } from "./timeline";

const at = (step: Step, line: LineTiming, needle: string, nth = 0, fallback = 12): number =>
  line.startFrame + (findWord(line, needle, nth)?.start ?? fallback) - step.start;

const [problem, paste, scan, copy, done] = STEPS;
const hook = lineById("hook");
const problemLine = lineById("problem");
const solution = lineById("solution");
const scanLine = lineById("scan");
const result = lineById("result");
const cta = lineById("cta");

export const CHIPS: Record<string, ChipSpec[]> = {
  [problem.id]: [
    { label: "Preset keren", at: at(problem, hook, "keren"), kind: "ok" },
    { label: "Link nggak ada", at: at(problem, hook, "link-nya"), kind: "bad" },
    { label: "Komentar minta link", at: at(problem, problemLine, "komentar"), kind: "bad" },
    { label: "Bio kosong", at: at(problem, problemLine, "bio"), kind: "bad" },
  ],
  [paste.id]: [
    { label: "Salin link video", at: at(paste, solution, "santai") },
    { label: "Tempel di AM Finder", at: at(paste, solution, "tempel") },
  ],
  [scan.id]: [
    { label: "Deskripsi", at: at(scan, scanLine, "deskripsi") },
    { label: "Bio", at: at(scan, scanLine, "bio") },
    { label: "Komentar", at: at(scan, scanLine, "komentar") },
  ],
  [copy.id]: [
    { label: "Link 5MB", at: at(copy, result, "link") },
    { label: "File XML", at: at(copy, result, "muncul") },
    { label: "Tinggal salin", at: at(copy, result, "tinggal") },
  ],
  [done.id]: [
    { label: "Tanpa akun", at: at(done, cta, "tanpa", 0) },
    { label: "Tanpa iklan", at: at(done, cta, "tanpa", 1) },
  ],
};
