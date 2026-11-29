"use client";

import { ActivityHeatmapMonth } from "react-activity-heatmap";
import type { TrackerEntry } from "@/lib/types";
import { toLocalISODate } from "@/lib/date";

const COLORS = {
  level0: "rgba(255,255,255,0.055)",
  level1: "#365314",
  level2: "#65a30d",
  level3: "#bef264",
  level4: "#bef264",
};

export function HabitHeatmap({ entries }: { entries: TrackerEntry[] }) {
  const today = new Date();
  const todayISO = toLocalISODate(today);
  const start = new Date(today);
  start.setDate(today.getDate() - 364);
  const startISO = toLocalISODate(start);
  const byDate = new Map(entries.map((entry) => [entry.date, entry.count]));

  const activities = Array.from(byDate.entries())
    .filter(([date]) => date >= startISO && date <= todayISO)
    .map(([date, count]) => ({
      date: new Date(`${date}T12:00:00`),
      count,
      level: count >= 3 ? 3 : count === 2 ? 2 : count > 0 ? 1 : 0,
    }));

  const months = Array.from({ length: 12 }, (_, offset) => {
    const date = new Date(today.getFullYear(), today.getMonth() - 11 + offset, 1, 12);
    return { month: date.getMonth() + 1, year: date.getFullYear() };
  });

  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 xl:grid-cols-4">
      {months.map(({ month, year }) => (
        <div key={`${year}-${month}`} className="min-w-0 overflow-hidden">
          <ActivityHeatmapMonth
            activities={activities}
            month={month}
            year={year}
            cellStyle={{ width: "0.66rem", height: "0.66rem", borderRadius: "3px", margin: "2px" }}
            monthNameStyle={{ color: "#94a3b8", fontSize: "11px", fontWeight: 600, marginBottom: "8px" }}
            tooltipStyle={{ border: "1px solid rgba(148,163,184,.25)", borderRadius: "8px", background: "#0f172a", color: "#e2e8f0", padding: "6px 8px", fontSize: "11px" }}
            customCellColors={COLORS}
            monthNameFormat="short"
            locale="en"
            ariaLabel={`Habit activity for ${new Date(year, month - 1, 1).toLocaleDateString("en", { month: "long", year: "numeric" })}`}
            cellAriaLabel={(cell) => {
              const date = toLocalISODate(cell.date);
              const count = cell.count;
              return `${date}: ${count} completion${count === 1 ? "" : "s"}`;
            }}
          />
        </div>
      ))}
    </div>
  );
}
