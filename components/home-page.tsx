"use client";

import { motion } from "framer-motion";
import {
  ArrowDown,
  ArrowUpRight,
  Code2,
  Github,
  LockKeyhole,
  Sparkles,
  TerminalSquare,
} from "lucide-react";
import { BackgroundBeams } from "@/components/aceternity/effects";
import { Showcase } from "@/components/github/showcase";
import { AnimatedGradientText, BentoGrid, Meteors, Spotlight } from "@/components/magic-ui/effects";
import { HabitTracker } from "@/components/tracker/habit-tracker";
import { Card } from "@/components/ui/card";

const GITHUB_USERNAME = process.env.NEXT_PUBLIC_GITHUB_USERNAME || "vinitprajapat0822-coder";
const GITHUB_URL = `https://github.com/${GITHUB_USERNAME}`;

const featureCards = [
  { icon: <Github className="size-4" />, label: "Live GitHub data", description: "Profile, repositories and pull requests" },
  { icon: <Code2 className="size-4" />, label: "Contribution view", description: "A year of public activity at a glance" },
  { icon: <LockKeyhole className="size-4" />, label: "Private by default", description: "The personal log stays in your browser" },
  { icon: <TerminalSquare className="size-4" />, label: "No backend tracker", description: "No sign-in, database or cloud sync" },
];

export function HomePage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#070b14] text-white selection:bg-lime-300 selection:text-slate-950">
      <header className="relative z-20 mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
        <a href="#top" className="group inline-flex items-center gap-3" aria-label="GitHub Profile Mirror home">
          <span className="flex size-9 items-center justify-center rounded-xl border border-lime-300/20 bg-lime-300/10 text-lime-200 transition-colors group-hover:bg-lime-300/15">
            <Code2 className="size-4" />
          </span>
          <span className="text-sm font-semibold tracking-tight text-white">profile<span className="text-lime-300">.mirror</span></span>
        </a>
        <nav className="flex items-center gap-2 sm:gap-5">
          <a href="#mirror" className="hidden text-xs font-medium text-slate-400 transition-colors hover:text-white sm:inline">GitHub mirror</a>
          <a href="#tracker" className="hidden text-xs font-medium text-slate-400 transition-colors hover:text-white sm:inline">Habit tracker</a>
          <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="inline-flex h-9 items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-3.5 text-xs font-semibold text-slate-200 transition-all hover:border-lime-300/30 hover:bg-white/8">
            <Github className="size-3.5" /> GitHub <ArrowUpRight className="size-3" />
          </a>
        </nav>
      </header>

      <section id="top" className="relative isolate flex min-h-[690px] items-center overflow-hidden border-b border-white/[0.06]">
        <Spotlight />
        <Meteors count={17} />
        <BackgroundBeams />
        <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-14 px-5 pb-20 pt-20 sm:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-10 lg:pb-28 lg:pt-24">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-lime-300/15 bg-lime-300/[0.06] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-lime-200">
              <span className="size-1.5 animate-pulse rounded-full bg-lime-300" /> Public profile · live mirror
            </div>
            <h1 className="max-w-3xl text-5xl font-semibold leading-[1.08] tracking-[-0.055em] sm:text-6xl lg:text-7xl">
              <span className="block text-white">Mirror of</span>
              <AnimatedGradientText>@{GITHUB_USERNAME}</AnimatedGradientText>
            </h1>
            <p className="mt-7 max-w-xl text-base leading-7 text-slate-400 sm:text-lg sm:leading-8">
              A live, focused view of your GitHub footprint — profile, repositories, pull requests and contribution activity — paired with a private daily habit log.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-lime-300 px-6 text-sm font-semibold text-slate-950 shadow-[0_0_35px_rgba(190,242,100,0.12)] transition-all hover:-translate-y-0.5 hover:bg-lime-200">
                <Github className="size-4" /> View GitHub <ArrowUpRight className="size-4" />
              </a>
              <a href="#tracker" className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.035] px-6 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:border-white/25 hover:bg-white/8">
                Open Tracker <ArrowDown className="size-4" />
              </a>
            </div>
            <div className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-slate-600">
              <span className="inline-flex items-center gap-1.5"><Sparkles className="size-3.5 text-lime-300/70" /> Next.js 16</span>
              <span>Tailwind CSS v4</span>
              <span>Browser-local storage</span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.85, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="relative"
          >
            <div className="absolute -inset-8 rounded-[36px] bg-gradient-to-br from-lime-300/10 via-transparent to-indigo-400/10 blur-2xl" />
            <Card className="relative overflow-hidden rounded-[28px] border-white/10 bg-[#0d1423]/85 p-5 sm:p-6">
              <div className="flex items-center justify-between border-b border-white/8 pb-4">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-8 items-center justify-center rounded-xl bg-lime-300/10 text-lime-200"><TerminalSquare className="size-4" /></span>
                  <div>
                    <p className="text-xs font-semibold text-white">profile.snapshot</p>
                    <p className="mt-0.5 text-[10px] text-slate-600">public data · read only</p>
                  </div>
                </div>
                <span className="rounded-full border border-emerald-300/15 bg-emerald-300/[0.06] px-2.5 py-1 text-[9px] font-semibold uppercase tracking-wider text-emerald-200">Connected</span>
              </div>
              <div className="space-y-3 py-5 font-mono text-xs leading-6">
                <p><span className="text-indigo-300">const</span> <span className="text-sky-200">profile</span> <span className="text-slate-500">=</span> <span className="text-slate-500">&#123;</span></p>
                <p className="pl-5"><span className="text-lime-200">username</span><span className="text-slate-500">:</span> <span className="text-amber-200">"{GITHUB_USERNAME}"</span><span className="text-slate-500">,</span></p>
                <p className="pl-5"><span className="text-lime-200">source</span><span className="text-slate-500">:</span> <span className="text-amber-200">"api.github.com"</span><span className="text-slate-500">,</span></p>
                <p className="pl-5"><span className="text-lime-200">visibility</span><span className="text-slate-500">:</span> <span className="text-amber-200">"public"</span><span className="text-slate-500">,</span></p>
                <p className="pl-5"><span className="text-lime-200">tracker</span><span className="text-slate-500">:</span> <span className="text-amber-200">"local-only"</span></p>
                <p><span className="text-slate-500">&#125;</span><span className="text-slate-500">;</span></p>
              </div>
              <div className="grid grid-cols-2 gap-2 border-t border-white/8 pt-4">
                <div className="rounded-2xl bg-white/[0.035] p-3.5">
                  <p className="text-[10px] text-slate-600">PROFILE SYNC</p>
                  <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-white"><span className="size-1.5 rounded-full bg-lime-300" /> On load</p>
                </div>
                <div className="rounded-2xl bg-white/[0.035] p-3.5">
                  <p className="text-[10px] text-slate-600">PRIVATE DATA</p>
                  <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-white"><LockKeyhole className="size-3.5 text-lime-200" /> Local only</p>
                </div>
              </div>
            </Card>
          </motion.div>
        </div>
        <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-28 bg-gradient-to-t from-[#070b14] to-transparent" />
      </section>

      <section id="mirror" className="relative z-10 scroll-mt-20 py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mb-9 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-lime-200">01 / GitHub mirror</p>
              <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">Your work, in one view.</h2>
              <p className="mt-3 max-w-xl text-sm leading-6 text-slate-400">Live public profile data, repository snapshots and pull request totals, fetched directly from GitHub.</p>
            </div>
            <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 transition-colors hover:text-lime-200">Open GitHub profile <ArrowUpRight className="size-3.5" /></a>
          </div>
          <BentoGrid>
            {featureCards.map((feature, index) => (
              <motion.div key={feature.label} initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.06 }}>
                <div className="h-full rounded-2xl border border-white/8 bg-white/[0.025] p-4 transition-colors hover:border-lime-300/15 hover:bg-white/[0.04]">
                  <div className="mb-3 inline-flex rounded-lg bg-lime-300/10 p-2 text-lime-200">{feature.icon}</div>
                  <p className="text-xs font-semibold text-slate-200">{feature.label}</p>
                  <p className="mt-1 text-[11px] leading-5 text-slate-500">{feature.description}</p>
                </div>
              </motion.div>
            ))}
          </BentoGrid>
          <div className="mt-6">
            <Showcase username={GITHUB_USERNAME} />
          </div>
        </div>
      </section>

      <div className="border-y border-white/[0.05] bg-gradient-to-r from-transparent via-white/[0.025] to-transparent">
        <HabitTracker />
      </div>

      <footer className="relative z-10 border-t border-white/[0.06]">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div className="flex items-center gap-3">
            <span className="flex size-8 items-center justify-center rounded-xl border border-lime-300/15 bg-lime-300/8 text-lime-200"><Code2 className="size-4" /></span>
            <div>
              <p className="text-xs font-semibold text-white">profile<span className="text-lime-300">.mirror</span></p>
              <p className="mt-0.5 text-[10px] text-slate-600">A public profile mirror with a local-first tracker.</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-xs text-slate-500">
            <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 hover:text-white"><Github className="size-3.5" /> GitHub</a>
            <a href="#mirror" className="hover:text-white">Profile mirror</a>
            <a href="#tracker" className="hover:text-white">Habit tracker</a>
            <span className="text-slate-700">Built with shadcn/ui + Magic UI</span>
          </div>
        </div>
      </footer>
    </main>
  );
}
