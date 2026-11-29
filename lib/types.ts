export interface TrackerEntry {
  date: string;
  count: number;
}

export interface HabitTrackerData {
  version: 1;
  entries: TrackerEntry[];
}

export interface HabitTrackerStats {
  currentStreak: number;
  bestStreak: number;
  totalCompletions: number;
  todayCount: number;
  activeDays: number;
}
