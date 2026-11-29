import type { TrackerEntry } from "./types";
import { daysBetweenISO } from "./date";

export interface StreakSummary {
  current: number;
  best: number;
}

/** Returns the trailing streak ending on the latest active date and the all-time best streak. */
export function computeStreaks(entries: TrackerEntry[]): StreakSummary {
  const activeDates = [...new Set(
    entries
      .filter((entry) => entry.count > 0 && /^\d{4}-\d{2}-\d{2}$/.test(entry.date))
      .map((entry) => entry.date),
  )].sort();

  if (activeDates.length === 0) {
    return { current: 0, best: 0 };
  }

  let current = 1;
  let best = 1;

  for (let index = 1; index < activeDates.length; index += 1) {
    const previous = activeDates[index - 1];
    const currentDate = activeDates[index];
    if (previous === undefined || currentDate === undefined) continue;

    if (daysBetweenISO(previous, currentDate) === 1) {
      current += 1;
    } else {
      current = 1;
    }

    best = Math.max(best, current);
  }

  return { current, best };
}
