"use client";

import { useEffect, useRef, useState } from "react";
import { Activity, CalendarCheck, Flame, LockKeyhole, RotateCcw, ShieldCheck, Sparkles, X } from "lucide-react";
import { HabitStreakCard } from "@molecule/app-habit-streak-card-react";
import type { StreakDay } from "@molecule/app-habit-streak-card-react";
import { MoleculeProviders } from "@/components/providers/molecule-provider";
import { HabitHeatmap } from "@/components/tracker/habit-heatmap";
import { useHabitTracker } from "@/hooks/use-habit-tracker";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";

function HabitStreakSummary({
  currentStreak,
  bestStreak,
  totalCompletions,
  heatmap,
}: {
  currentStreak: number;
  bestStreak: number;
  totalCompletions: number;
  heatmap: StreakDay[];
}) {
  return (
    <div className="streak-card-light rounded-2xl bg-slate-50 p-3 text-slate-950">
      <HabitStreakCard
        name="Daily habit"
        icon={<span aria-hidden="true">✦</span>}
        currentStreak={currentStreak}
        bestStreak={bestStreak}
        totalCompletions={totalCompletions}
        heatmap={heatmap}
        heatmapDays={30}
      />
    </div>
  );
}

export function HabitTracker() {
  const {
    data,
    hydrated,
    stats,
    last365Days,
    markToday,
    reset,
    migrationWarning,
    dismissMigrationWarning,
  } = useHabitTracker();
  const [resetOpen, setResetOpen] = useState(false);
  const resetTriggerRef = useRef<HTMLButtonElement>(null);
  const cancelButtonRef = useRef<HTMLButtonElement>(null);
  const dialogContentRef = useRef<HTMLDivElement>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!resetOpen) return;

    previouslyFocusedRef.current = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : resetTriggerRef.current;

    const frame = window.requestAnimationFrame(() => cancelButtonRef.current?.focus());
    const trapFocus = (event: KeyboardEvent): void => {
      if (event.key !== "Tab") return;
      const container = dialogContentRef.current;
      if (!container) return;

      const focusable = Array.from(container.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      )).filter((element) => element.getAttribute("aria-hidden") !== "true");
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (!first || !last) {
        event.preventDefault();
        return;
      }

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", trapFocus);
    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener("keydown", trapFocus);
      const returnTarget = previouslyFocusedRef.current;
      if (returnTarget?.isConnected) {
        returnTarget.focus();
      } else {
        resetTriggerRef.current?.focus();
      }
    };
  }, [resetOpen]);

  const streakHeatmap: StreakDay[] = Array.from({ length: 30 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (29 - index));
    const iso = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    return { date: iso, count: data.entries.find((entry) => entry.date === iso)?.count ?? 0 };
  });

  return (
    <MoleculeProviders>
      <section id="tracker" className="scroll-mt-24 py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mb-9 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-lime-300/15 bg-lime-300/5 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.17em] text-lime-200">
                <LockKeyhole className="size-3" /> Personal space
              </div>
              <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">Private Habit Tracker</h2>
              <p className="mt-3 text-sm leading-6 text-slate-400 sm:text-base">A small daily log with a clear history, streaks and no account to connect.</p>
            </div>
            <div className="inline-flex items-center gap-2 self-start rounded-full border border-white/8 bg-white/[0.035] px-3 py-2 text-xs text-slate-400 md:self-auto">
              <ShieldCheck className="size-4 text-lime-200" /> Stored in this browser only
            </div>
          </div>

          <div className="grid gap-4 xl:grid-cols-[0.85fr_1.15fr]">
            <Card className="overflow-hidden">
              <CardHeader className="border-b border-white/8 pb-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <CardTitle className="text-lg">Your progress</CardTitle>
                    <CardDescription className="mt-1">Consistency is measured one day at a time.</CardDescription>
                  </div>
                  <span className="rounded-xl border border-lime-300/15 bg-lime-300/8 p-2.5 text-lime-200"><Flame className="size-5" /></span>
                </div>
              </CardHeader>
              <CardContent className="space-y-5 pt-5">
                {!hydrated ? (
                  <Skeleton className="h-36 w-full rounded-2xl" />
                ) : (
                  <HabitStreakSummary
                    currentStreak={stats.currentStreak}
                    bestStreak={stats.bestStreak}
                    totalCompletions={stats.totalCompletions}
                    heatmap={streakHeatmap}
                  />
                )}
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-white/8 bg-white/[0.035] p-4">
                    <div className="flex items-center gap-2 text-xs text-slate-500"><CalendarCheck className="size-3.5" /> Today</div>
                    <p className="mt-2 text-2xl font-semibold text-white">{hydrated ? stats.todayCount : "—"}</p>
                    <p className="mt-1 text-[11px] text-slate-600">Completions logged</p>
                  </div>
                  <div className="rounded-2xl border border-white/8 bg-white/[0.035] p-4">
                    <div className="flex items-center gap-2 text-xs text-slate-500"><Activity className="size-3.5" /> Active days</div>
                    <p className="mt-2 text-2xl font-semibold text-white">{hydrated ? stats.activeDays : "—"}</p>
                    <p className="mt-1 text-[11px] text-slate-600">Days with activity</p>
                  </div>
                </div>
                <Button
                  className="w-full"
                  size="lg"
                  onClick={markToday}
                  disabled={!hydrated}
                  aria-label="Mark today's habit completion"
                >
                  <Sparkles className="size-4" /> Mark Today
                </Button>
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/8 pt-4">
                  <p className="max-w-[16rem] text-[11px] leading-5 text-slate-600">Multiple marks on the same date increase that day’s count.</p>
                  <Button
                    ref={resetTriggerRef}
                    variant="ghost"
                    size="sm"
                    onClick={() => setResetOpen(true)}
                    disabled={!hydrated}
                    aria-haspopup="dialog"
                    aria-expanded={resetOpen}
                  >
                    <RotateCcw className="size-3.5" /> Reset
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="border-b border-white/8 pb-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <CardTitle className="text-lg">Activity heatmap</CardTitle>
                    <CardDescription className="mt-1">Your last 365 days, grouped by month.</CardDescription>
                  </div>
                  <span className="rounded-xl border border-white/8 bg-white/[0.04] p-2.5 text-lime-200"><Activity className="size-5" /></span>
                </div>
              </CardHeader>
              <CardContent className="pt-5">
                {!hydrated ? <Skeleton className="h-72 w-full rounded-2xl" /> : <HabitHeatmap entries={last365Days} />}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/8 pt-4">
                  <p className="text-[11px] text-slate-600">{hydrated ? `${last365Days.length} active date${last365Days.length === 1 ? "" : "s"} in the visible year` : "Loading local history…"}</p>
                  <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
                    Less <span className="size-2.5 rounded-[3px] bg-white/10" /><span className="size-2.5 rounded-[3px] bg-lime-950" /><span className="size-2.5 rounded-[3px] bg-lime-700" /><span className="size-2.5 rounded-[3px] bg-lime-300" /> More
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <p className="mt-4 flex items-start gap-2 text-[11px] leading-5 text-slate-600">
            <LockKeyhole className="mt-0.5 size-3.5 shrink-0" /> This tracker uses localStorage in the current browser profile. It has no backend or cloud sync. Anyone with access to this browser profile may be able to view its saved data.
          </p>
        </div>
      </section>

      {migrationWarning ? (
        <div role="status" aria-live="polite" className="fixed bottom-5 right-5 z-[120] flex max-w-sm items-start gap-3 rounded-xl border border-amber-300/25 bg-[#172033] p-4 text-sm text-amber-100 shadow-2xl">
          <span className="flex-1">Saved tracker data used an unsupported version and was cleared. A fresh version-1 tracker has been started.</span>
          <Button variant="ghost" size="icon" aria-label="Dismiss tracker migration warning" onClick={dismissMigrationWarning}>
            <X className="size-4" />
          </Button>
        </div>
      ) : null}

      <Dialog
        open={resetOpen}
        onOpenChange={setResetOpen}
        title="Reset tracker history?"
        description="This removes all saved entries and resets the current and best streaks on this browser. This action cannot be undone."
      >
        <div ref={dialogContentRef} className="flex justify-end gap-2">
          <Button ref={cancelButtonRef} variant="outline" onClick={() => setResetOpen(false)}>Cancel</Button>
          <Button variant="destructive" onClick={() => { reset(); setResetOpen(false); }}>Reset data</Button>
        </div>
      </Dialog>
    </MoleculeProviders>
  );
}
