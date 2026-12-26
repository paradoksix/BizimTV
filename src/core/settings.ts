import type { Settings } from "./types.ts";

export const DEFAULT_SETTINGS: Settings = { order: "hls", guideShiftMin: 0 };

const SHIFT_STEP_MIN = 30;
const MAX_SHIFT_MIN = 12 * 60;

/** Geçersiz değerde `undefined` döner. */
export function readSettings(input: unknown): Settings | undefined {
  const { order, guideShiftMin, fileSubtitles } = (input ?? {}) as Record<string, unknown>;
  if (order !== "hls" && order !== "ts") return undefined;
  if (typeof guideShiftMin !== "number" || !Number.isInteger(guideShiftMin / SHIFT_STEP_MIN)) return undefined;
  return Math.abs(guideShiftMin) <= MAX_SHIFT_MIN ? { order, guideShiftMin, ...(fileSubtitles === true ? { fileSubtitles } : {}) } : undefined;
}
