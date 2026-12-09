import script from "./script.json";
import manifest from "../public/voice/manifest.json";

export type Part = { t: string; hl?: boolean };
export type WordTiming = { text: string; hl: boolean; start: number; end: number };
export type Chunk = { words: WordTiming[]; start: number; end: number };
export type LineTiming = {
  id: string;
  parts: Part[];
  startFrame: number;
  durationFrames: number;
  voiceFrom: number;
  voiceFrames: number;
  words: WordTiming[];
  chunks: Chunk[];
};

type Token = { text: string; hl: boolean };

const tokenize = (parts: Part[]): Token[] => {
  const tokens: Token[] = [];
  let glue = false;
  for (const part of parts) {
    for (const piece of part.t.split(/(\s+)/)) {
      if (piece === "") continue;
      if (/^\s+$/.test(piece)) {
        glue = false;
        continue;
      }
      if (glue && tokens.length > 0) {
        tokens[tokens.length - 1].text += piece;
      } else {
        tokens.push({ text: piece, hl: Boolean(part.hl) });
      }
      glue = true;
    }
  }
  return tokens;
};

const weightOf = (word: string): number => {
  const letters = word.replace(/[^\p{L}\p{N}]/gu, "").length;
  const comma = /,$/.test(word) ? 2.5 : 0;
  const stop = /[.?!]$/.test(word) ? 4 : 0;
  return letters + comma + stop + 1.2;
};

const buildChunks = (words: WordTiming[], lineEnd: number): Chunk[] => {
  const groups: WordTiming[][] = [];
  let current: WordTiming[] = [];
  for (const word of words) {
    current.push(word);
    if (/[,.?!]$/.test(word.text) || current.length >= 4) {
      groups.push(current);
      current = [];
    }
  }
  if (current.length > 0) groups.push(current);
  return groups.map((group, i) => ({
    words: group,
    start: group[0].start,
    end: i + 1 < groups.length ? groups[i + 1][0].start : lineEnd,
  }));
};

const durations = manifest.lines as Record<string, { duration: number }>;

const build = (): LineTiming[] => {
  const fps = script.fps;
  let cursor = 0;
  return script.lines.map((line, index) => {
    const isLast = index === script.lines.length - 1;
    const voiceSeconds = durations[line.id].duration;
    const leadFrames = Math.round(script.lead * fps);
    const voiceFrames = Math.round(voiceSeconds * fps);
    const durationFrames = Math.ceil(
      (script.lead + voiceSeconds + (isLast ? script.lastTail : script.tail)) * fps,
    );
    const tokens = tokenize(line.parts);
    const total = tokens.reduce((sum, token) => sum + weightOf(token.text), 0);
    let acc = 0;
    const words: WordTiming[] = tokens.map((token) => {
      const start = leadFrames + Math.round((voiceFrames * acc) / total);
      acc += weightOf(token.text);
      const end = leadFrames + Math.round((voiceFrames * acc) / total);
      return { text: token.text, hl: token.hl, start, end };
    });
    const timing: LineTiming = {
      id: line.id,
      parts: line.parts,
      startFrame: cursor,
      durationFrames,
      voiceFrom: cursor + leadFrames,
      voiceFrames,
      words,
      chunks: buildChunks(words, durationFrames),
    };
    cursor += durationFrames;
    return timing;
  });
};

export const TIMELINE: LineTiming[] = build();
export const TOTAL_FRAMES = TIMELINE.reduce((sum, line) => sum + line.durationFrames, 0);
export const VOICE_READY = manifest.generated;

export const lineById = (id: string): LineTiming => {
  const found = TIMELINE.find((line) => line.id === id);
  if (!found) throw new Error(`Line ${id} not found`);
  return found;
};

export const findWord = (line: LineTiming, needle: string, nth = 0): WordTiming | undefined =>
  line.words.filter((word) => word.text.toLowerCase().startsWith(needle.toLowerCase()))[nth];
