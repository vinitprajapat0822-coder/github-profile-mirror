"use client";

import { useMemo, useState, type ReactNode } from "react";
import Image from "next/image";
import {
  ArrowUpRight,
  GitFork,
  GitPullRequest,
  MapPin,
  Globe2,
  Github,
  Star,
  RefreshCw,
  Code2,
  ExternalLink,
  CalendarDays,
} from "lucide-react";
import { Card3D, GlowingBorder } from "@/components/aceternity/effects";
import { useGitHubProfile } from "@/components/github/use-github-profile";
import type { ContributionDay, ContributionSource, GitHubProfileData, GitHubRepo } from "@/components/github/types";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { TabPanel, Tabs } from "@/components/ui/tabs";
import { Tooltip } from "@/components/ui/tooltip";
import { formatShortDate } from "@/lib/date";

function Metric({ label, value, icon }: { label: string; value: string | number; icon: ReactNode }) {
  return (
    <div className="rounded-2xl border border-white/8 bg-white/[0.035] p-4">
      <div className="flex items-center justify-between gap-3 text-slate-500">
        <span className="text-xs">{label}</span>
        <span className="text-lime-200">{icon}</span>
      </div>
      <p className="mt-3 text-2xl font-semibold tracking-tight text-white">{value.toLocaleString()}</p>
    </div>
  );
}

function ProfileSkeleton() {
  return (
    <div className="space-y-4">
      <Card className="p-6 md:p-8">
        <div className="flex flex-col gap-5 md:flex-row md:items-center">
          <Skeleton className="size-24 shrink-0 rounded-full" />
          <div className="flex-1 space-y-3">
            <Skeleton className="h-7 w-52" />
            <Skeleton className="h-4 w-36" />
            <Skeleton className="h-4 w-full max-w-xl" />
          </div>
        </div>
      </Card>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => <Skeleton key={index} className="h-24 rounded-2xl" />)}
      </div>
      <Card className="p-6"><Skeleton className="h-36 w-full" /></Card>
    </div>
  );
}

function ContributionGraph({ days, total, source }: { days: ContributionDay[]; total: number; source: ContributionSource }) {
  const cells = useMemo(() => {
    const map = new Map(days.map((day) => [day.date, day]));
    const end = new Date();
    end.setHours(12, 0, 0, 0);
    const start = new Date(end);
    start.setDate(end.getDate() - 364);
    start.setDate(start.getDate() - start.getDay());
    const result: Array<{ date: string | null; count: number; level: number }> = [];
    for (let offset = 0; offset < 371; offset += 1) {
      const current = new Date(start);
      current.setDate(start.getDate() + offset);
      const date = `${current.getFullYear()}-${String(current.getMonth() + 1).padStart(2, "0")}-${String(current.getDate()).padStart(2, "0")}`;
      const entry = map.get(date);
      if (current > end) break;
      result.push({ date, count: entry?.count ?? 0, level: entry?.level ?? 0 });
    }
    return result;
  }, [days]);

  const levelClass = (level: number) => {
    if (level <= 0) return "bg-white/[0.055]";
    if (level === 1) return "bg-lime-950";
    if (level === 2) return "bg-lime-700";
    if (level === 3) return "bg-lime-500";
    return "bg-lime-300";
  };

  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-white">Contribution activity</p>
          <p className="mt-1 text-xs text-slate-500">
            {source === "events"
              ? `${total.toLocaleString()} public events observed in the last 30 days · fallback view`
              : `Last 365 days · ${total.toLocaleString()} public contributions`}
          </p>
        </div>
        <div className="hidden items-center gap-1.5 text-[10px] text-slate-500 sm:flex">
          Less <span className="size-2 rounded-[3px] bg-white/10" /><span className="size-2 rounded-[3px] bg-lime-950" /><span className="size-2 rounded-[3px] bg-lime-700" /><span className="size-2 rounded-[3px] bg-lime-500" /><span className="size-2 rounded-[3px] bg-lime-300" /> More
        </div>
      </div>
      {source === "unavailable" || days.length === 0 ? (
        <Alert className="flex min-h-20 items-center gap-3 border-amber-300/20 bg-amber-300/[0.06] text-amber-100">
          <span aria-hidden="true" className="flex size-7 shrink-0 items-center justify-center rounded-full bg-amber-300/10 font-semibold">!</span>
          <div>
            <AlertTitle>Contribution data unavailable</AlertTitle>
            <AlertDescription className="text-xs text-amber-100/70">GitHub did not return contribution calendar data or recent public events. Other profile data remains available.</AlertDescription>
          </div>
        </Alert>
      ) : (
        <div className="overflow-x-auto pb-2">
          <div className="min-w-[680px]">
            <div className="mb-2 flex h-4 items-center text-[10px] text-slate-600">
              <span>365 days ago</span><span className="ml-auto">Today</span>
            </div>
            <div className="contribution-grid">
              {cells.map((cell, index) => (
                <Tooltip key={cell.date ?? `empty-${index}`} content={cell.date ? `${cell.count} contribution${cell.count === 1 ? "" : "s"} · ${formatShortDate(cell.date)}` : ""}>
                  <span className={`contribution-cell ${levelClass(cell.level)}`} aria-label={cell.date ? `${cell.count} contributions on ${cell.date}` : "No activity"} />
                </Tooltip>
              ))}
            </div>
            <div className="mt-2 flex justify-between text-[10px] text-slate-600"><span>Sun</span><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span></div>
          </div>
        </div>
      )}
    </div>
  );
}

function PullRequestBreakdown({ pullRequests, username }: { pullRequests: GitHubProfileData["pullRequests"]; username: string }) {
  const total = pullRequests.open + pullRequests.merged + pullRequests.closed;
  const rows = [
    { label: "Merged", value: pullRequests.merged, color: "bg-lime-300" },
    { label: "Open", value: pullRequests.open, color: "bg-sky-400" },
    { label: "Closed", value: pullRequests.closed, color: "bg-slate-500" },
  ];
  return (
    <div className="rounded-2xl border border-white/8 bg-white/[0.035] p-5">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-white">Pull request breakdown</p>
          <p className="mt-1 text-xs text-slate-500">Authored by @{username}</p>
        </div>
        <span className="text-2xl font-semibold text-white">{total.toLocaleString()}</span>
      </div>
      <div className="space-y-4">
        {rows.map((row) => (
          <div key={row.label}>
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="text-slate-400">{row.label}</span>
              <span className="font-medium text-slate-200">{row.value.toLocaleString()}</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-white/8">
              <div className={`h-full rounded-full ${row.color}`} style={{ width: `${total ? (row.value / total) * 100 : 0}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function RepositoryCard({ repo }: { repo: GitHubRepo }) {
  return (
    <a href={repo.html_url} target="_blank" rel="noreferrer" className="group block rounded-2xl border border-white/8 bg-white/[0.035] p-5 transition-all hover:-translate-y-0.5 hover:border-lime-300/25 hover:bg-white/[0.055]">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <Code2 className="size-4 shrink-0 text-lime-200" />
          <h4 className="truncate text-sm font-semibold text-white group-hover:text-lime-100">{repo.name}</h4>
        </div>
        <ArrowUpRight className="size-4 shrink-0 text-slate-600 transition-colors group-hover:text-lime-200" />
      </div>
      <p className="mt-3 line-clamp-2 min-h-10 text-xs leading-5 text-slate-400">{repo.description || "No description provided."}</p>
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-slate-500">
        {repo.language ? <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full bg-indigo-300" />{repo.language}</span> : null}
        <span className="inline-flex items-center gap-1"><Star className="size-3" />{repo.stargazers_count}</span>
        <span className="inline-flex items-center gap-1"><GitFork className="size-3" />{repo.forks_count}</span>
      </div>
    </a>
  );
}

export function Showcase({ username }: { username: string }) {
  const state = useGitHubProfile(username);
  const [tab, setTab] = useState("overview");

  if (state.status === "loading") return <ProfileSkeleton />;

  if (state.status === "error") {
    return (
      <Card className="border-rose-300/15 p-7">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-white">GitHub data could not be loaded</p>
            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">{state.error}</p>
          </div>
          <Button variant="outline" onClick={() => window.location.reload()}><RefreshCw className="size-4" />Retry</Button>
        </div>
      </Card>
    );
  }

  const { profile, repos, pullRequests, contributions, contributionTotal, contributionSource, fetchedAt } = state.data;
  const blogUrl = profile.blog && (profile.blog.startsWith("http://") || profile.blog.startsWith("https://"))
    ? profile.blog
    : profile.blog ? `https://${profile.blog}` : null;

  return (
    <div className="space-y-4">
      <GlowingBorder className="rounded-[28px]">
        <Card3D className="profile-hero-card">
          <div className="flex flex-col gap-6 p-6 md:flex-row md:items-center md:p-8">
            <div className="size-24 shrink-0 self-start overflow-hidden rounded-full border border-white/15 bg-slate-800 shadow-[0_0_42px_rgba(163,230,53,0.12)]">
              <Image src={profile.avatar_url} alt={`${profile.login} GitHub avatar`} width={96} height={96} className="size-full object-cover" priority />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-lime-300/20 bg-lime-300/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.15em] text-lime-200">GitHub profile</span>
                <span className="text-[10px] text-slate-600">LIVE PUBLIC DATA</span>
              </div>
              <h3 className="mt-3 text-2xl font-semibold tracking-tight text-white sm:text-3xl">{profile.name || profile.login}</h3>
              <a href={profile.html_url} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-sm text-lime-200 hover:text-lime-100">
                @{profile.login}<ExternalLink className="size-3" />
              </a>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">{profile.bio || "No public bio has been added to this profile yet."}</p>
              <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-500">
                {profile.location ? <span className="inline-flex items-center gap-1.5"><MapPin className="size-3.5" />{profile.location}</span> : null}
                {blogUrl ? <a className="inline-flex items-center gap-1.5 hover:text-lime-200" href={blogUrl} target="_blank" rel="noreferrer"><Globe2 className="size-3.5" />Website</a> : null}
                <span className="inline-flex items-center gap-1.5"><CalendarDays className="size-3.5" />Joined {new Date(profile.created_at).getFullYear()}</span>
              </div>
            </div>
            <a href={profile.html_url} target="_blank" rel="noreferrer" className="inline-flex h-10 shrink-0 items-center justify-center gap-2 self-start rounded-full border border-white/15 px-4 text-xs font-semibold text-slate-200 transition-colors hover:border-lime-300/30 hover:bg-white/5 hover:text-white">
              View profile <ArrowUpRight className="size-4" />
            </a>
          </div>
        </Card3D>
      </GlowingBorder>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Metric label="Public repositories" value={profile.public_repos} icon={<Code2 className="size-4" />} />
        <Metric label="Followers" value={profile.followers} icon={<Github className="size-4" />} />
        <Metric label="Following" value={profile.following} icon={<ArrowUpRight className="size-4" />} />
        <Metric label="Pull requests" value={pullRequests.open + pullRequests.merged + pullRequests.closed} icon={<GitPullRequest className="size-4" />} />
      </div>

      <Card className="p-5 md:p-7">
        <Tabs
          value={tab}
          onValueChange={setTab}
          heading={(
            <div>
              <CardTitle className="text-lg">Profile mirror</CardTitle>
              <CardDescription className="mt-1">Public GitHub activity and repository snapshot.</CardDescription>
            </div>
          )}
          items={[
            { value: "overview", label: "Overview" },
            { value: "repositories", label: "Repositories", count: repos.length },
          ]}
        >
          <TabPanel value="overview">
            <div className="space-y-6">
              <ContributionGraph days={contributions} total={contributionTotal} source={contributionSource} />
              <div className="grid gap-3 lg:grid-cols-[1fr_0.85fr]">
                <PullRequestBreakdown pullRequests={pullRequests} username={profile.login} />
                <div className="rounded-2xl border border-white/8 bg-white/[0.035] p-5">
                  <p className="text-sm font-semibold text-white">Profile snapshot</p>
                  <div className="mt-4 space-y-3 text-xs">
                    <div className="flex justify-between gap-3"><span className="text-slate-500">Public repositories</span><span className="text-slate-200">{profile.public_repos}</span></div>
                    <div className="flex justify-between gap-3"><span className="text-slate-500">Followers / following</span><span className="text-slate-200">{profile.followers} / {profile.following}</span></div>
                    <div className="flex justify-between gap-3"><span className="text-slate-500">Company</span><span className="max-w-[55%] truncate text-right text-slate-200">{profile.company || "Not specified"}</span></div>
                    <div className="flex justify-between gap-3"><span className="text-slate-500">Last refreshed</span><span className="text-slate-200">{new Date(fetchedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span></div>
                  </div>
                  <p className="mt-5 border-t border-white/8 pt-4 text-[11px] leading-5 text-slate-600">Only public profile fields and public repositories are displayed. GitHub does not expose private activity here.</p>
                </div>
              </div>
            </div>
          </TabPanel>
          <TabPanel value="repositories">
            <div>
              {repos.length ? (
                <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                  {repos.map((repo) => <RepositoryCard key={repo.id} repo={repo} />)}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-white/10 p-8 text-center text-sm text-slate-500">No public repositories were returned for this account.</div>
              )}
              <p className="mt-4 text-[11px] text-slate-600">Showing up to six non-archived repositories sorted by stars, then last update. The GitHub REST API does not expose pinned repositories.</p>
            </div>
          </TabPanel>
        </Tabs>
      </Card>
    </div>
  );
}
