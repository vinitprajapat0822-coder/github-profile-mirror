"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { addDaysISO, daysBetweenISO, toLocalISODate } from "@/lib/date";
import { computeStreaks } from "@/lib/streaks";
import type { HabitTrackerData, HabitTrackerStats, TrackerEntry } from "@/lib/types";

export type { HabitTrackerData, TrackerEntry } from "@/lib/types";

const STORAGE_KEY = "habit-tracker-data";
const EMPTY_DATA: HabitTrackerData = { version: 1, entries: [] };

interface StorageReadResult {
  data: HabitTrackerData;
  migrated: boolean;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isValidISODate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [yearPart, monthPart, dayPart] = value.split("-");
  const year = Number(yearPart);
  const month = Number(monthPart);
  const day = Number(dayPart);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year
    && date.getUTCMonth() === month - 1
    && date.getUTCDate() === day;
}

function isTrackerEntry(value: unknown): value is TrackerEntry {
  if (!isRecord(value)) return false;
  return typeof value.date === "string"
    && isValidISODate(value.date)
    && typeof value.count === "number"
    && Number.isSafeInteger(value.count)
    && value.count > 0;
}

function readFromStorage(): StorageReadResult {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) return { data: EMPTY_DATA, migrated: false };

    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed) || parsed.version !== 1 || !Array.isArray(parsed.entries)) {
      window.localStorage.removeItem(STORAGE_KEY);
      return { data: EMPTY_DATA, migrated: true };
    }

    const totalsByDate = new Map<string, number>();
    const storedEntries: unknown[] = parsed.entries;
    for (const candidate of storedEntries) {
      if (!isTrackerEntry(candidate)) continue;
      const nextCount = (totalsByDate.get(candidate.date) ?? 0) + candidate.count;
      totalsByDate.set(candidate.date, Math.min(Number.MAX_SAFE_INTEGER, nextCount));
    }

    const entries = [...totalsByDate.entries()]
      .map(([date, count]) => ({ date, count }))
      .sort((left, right) => left.date.localeCompare(right.date));

    return { data: { version: 1, entries }, migrated: false };
  } catch {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Keep the in-memory empty state when browser storage is unavailable.
    }
    return { data: EMPTY_DATA, migrated: true };
  }
}

function writeToStorage(data: HabitTrackerData): void {
  try {
    const lockedData: HabitTrackerData = { version: 1, entries: data.entries };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lockedData));
  } catch {
    // The in-memory tracker remains usable when browser storage is unavailable.
  }
}

function getLatestMarkedDate(entries: TrackerEntry[]): string | null {
  return entries.reduce<string | null>(
    (latest, entry) => latest === null || entry.date > latest ? entry.date : latest,
    null,
  );
}

export function useHabitTracker() {
  const [data, setData] = useState<HabitTrackerData>(EMPTY_DATA);
  const [hydrated, setHydrated] = useState(false);
  const [lastMarkedDate, setLastMarkedDate] = useState<string | null>(null);
  const [currentStreakCount, setCurrentStreakCount] = useState(0);
  const [migrationWarning, setMigrationWarning] = useState(false);
  const lastMarkedDateRef = useRef<string | null>(null);
  const today = toLocalISODate();

  useEffect(() => {
    const stored = readFromStorage();
    const latestDate = getLatestMarkedDate(stored.data.entries);
    setData(stored.data);
    setLastMarkedDate(latestDate);
    lastMarkedDateRef.current = latestDate;
    setCurrentStreakCount(computeStreaks(stored.data.entries).current);
    setMigrationWarning(stored.migrated);
    setHydrated(true);

    const handleStorage = (event: StorageEvent): void => {
      if (event.key !== STORAGE_KEY && event.key !== null) return;
      const next = readFromStorage();
      const nextLastDate = getLatestMarkedDate(next.data.entries);
      setData(next.data);
      setLastMarkedDate(nextLastDate);
      lastMarkedDateRef.current = nextLastDate;
      setCurrentStreakCount(computeStreaks(next.data.entries).current);
      if (next.migrated) setMigrationWarning(true);
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    writeToStorage(data);
  }, [data, hydrated]);

  const markToday = useCallback((): void => {
    const date = toLocalISODate();
    const previousDate = lastMarkedDateRef.current;
    const gap = previousDate === null ? Number.POSITIVE_INFINITY : daysBetweenISO(previousDate, date);

    // Reset to zero after a missed day, then count today's mark as day one.
    setCurrentStreakCount((previousStreak) => {
      const baseline = gap > 1 ? 0 : previousStreak;
      return previousDate === date ? baseline : baseline + 1;
    });

    lastMarkedDateRef.current = date;
    setLastMarkedDate(date);
    setData((current) => {
      const existing = current.entries.find((entry) => entry.date === date);
      const nextEntries = existing
        ? current.entries.map((entry) => entry.date === date
          ? { ...entry, count: entry.count + 1 }
          : entry)
        : [...current.entries, { date, count: 1 }];

      return {
        version: 1,
        entries: nextEntries.sort((left, right) => left.date.localeCompare(right.date)),
      };
    });
  }, []);

  const reset = useCallback((): void => {
    lastMarkedDateRef.current = null;
    setLastMarkedDate(null);
    setCurrentStreakCount(0);
    setData(EMPTY_DATA);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // The cleared in-memory state remains applied if storage is unavailable.
    }
  }, []);

  const dismissMigrationWarning = useCallback((): void => {
    setMigrationWarning(false);
  }, []);

  const stats = useMemo<HabitTrackerStats>(() => {
    const totalCompletions = data.entries.reduce((sum, entry) => sum + entry.count, 0);
    const streaks = computeStreaks(data.entries);
    const gapFromToday = lastMarkedDate === null
      ? Number.POSITIVE_INFINITY
      : daysBetweenISO(lastMarkedDate, today);
    const currentStreak = gapFromToday > 1 ? 0 : currentStreakCount;
    const todayCount = data.entries.find((entry) => entry.date === today)?.count ?? 0;

    return {
      totalCompletions,
      currentStreak,
      bestStreak: streaks.best,
      todayCount,
      activeDays: data.entries.length,
    };
  }, [data.entries, lastMarkedDate, currentStreakCount, today]);

  const last365Days = useMemo(() => {
    const start = addDaysISO(today, -364);
    return data.entries.filter((entry) => entry.date >= start && entry.date <= today);
  }, [data.entries, today]);

  return {
    data,
    hydrated,
    lastMarkedDate,
    migrationWarning,
    dismissMigrationWarning,
    stats,
    last365Days,
    markToday,
    reset,
  };
}
