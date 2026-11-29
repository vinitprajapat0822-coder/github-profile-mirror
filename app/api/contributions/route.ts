import { NextResponse } from "next/server";
import * as cheerio from "cheerio";
import type { ContributionDay } from "@/components/github/types";
import { addDaysISO, daysBetweenISO, toLocalISODate } from "@/lib/date";

export const runtime = "nodejs";
export const revalidate = 3600;

const GITHUB_HEADERS: HeadersInit = {
  Accept: "text/html,application/vnd.github+json",
  "User-Agent": "github-profile-mirror",
  "X-GitHub-Api-Version": "2022-11-28",
};

interface GitHubPublicEvent {
  created_at: string;
}

interface ContributionResponse {
  days: ContributionDay[];
  total: number;
  source: "calendar" | "events";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isPublicEvent(value: unknown): value is GitHubPublicEvent {
  if (!isRecord(value)) return false;
  return typeof value.created_at === "string";
}

function parseContributionCalendar(html: string): ContributionResponse {
  const $ = cheerio.load(html);
  const days: ContributionDay[] = [];

  $("td.ContributionCalendar-day").each((_index, element) => {
    const cell = $(element);
    const date = cell.attr("data-date");
    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return;

    const rawLevel = Number(cell.attr("data-level") ?? 0);
    const label = cell.attr("aria-label") ?? "";
    const countMatch = label.match(/([\d,]+)\s+contributions?/i);
    const count = countMatch ? Number(countMatch[1].replace(/,/g, "")) : 0;
    const level = Number.isFinite(rawLevel) ? Math.min(4, Math.max(0, rawLevel)) : 0;

    days.push({
      date,
      count: Number.isFinite(count) ? count : 0,
      level,
    });
  });

  if (days.length === 0) {
    throw new Error("GitHub contribution calendar markup was not found.");
  }

  const uniqueDays = new Map(days.map((day) => [day.date, day]));
  const normalizedDays = [...uniqueDays.values()].sort((left, right) => left.date.localeCompare(right.date));
  const summaryText = $("h2").toArray()
    .map((heading) => $(heading).text().replace(/\s+/g, " ").trim())
    .find((text) => /contributions? in the last year/i.test(text)) ?? "";
  const totalMatch = summaryText.match(/([\d,]+)\s+contributions?/i);
  const parsedTotal = totalMatch ? Number(totalMatch[1].replace(/,/g, "")) : NaN;
  const total = Number.isFinite(parsedTotal)
    ? parsedTotal
    : normalizedDays.reduce((sum, day) => sum + day.count, 0);

  return { days: normalizedDays, total, source: "calendar" };
}

function contributionLevel(count: number): number {
  if (count <= 0) return 0;
  if (count === 1) return 1;
  if (count <= 3) return 2;
  if (count <= 6) return 3;
  return 4;
}

async function getEventsFallback(username: string): Promise<ContributionResponse> {
  const response = await fetch(
    `https://api.github.com/users/${encodeURIComponent(username)}/events/public?per_page=100`,
    {
      headers: {
        Accept: "application/vnd.github+json",
        "User-Agent": "github-profile-mirror",
        "X-GitHub-Api-Version": "2022-11-28",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    },
  );

  if (!response.ok) {
    throw new Error(`GitHub events endpoint returned ${response.status}.`);
  }

  const payload: unknown = await response.json();
  if (!Array.isArray(payload)) {
    throw new Error("GitHub events response was invalid.");
  }
  const events: unknown[] = payload;

  const today = toLocalISODate();
  const firstDate = addDaysISO(today, -29);
  const counts = new Map<string, number>();

  for (const item of events) {
    if (!isPublicEvent(item)) continue;
    const date = item.created_at.slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) continue;
    if (daysBetweenISO(firstDate, date) < 0 || daysBetweenISO(date, today) < 0) continue;
    counts.set(date, (counts.get(date) ?? 0) + 1);
  }

  const start = addDaysISO(today, -364);
  const days: ContributionDay[] = [];
  for (let offset = 0; offset < 365; offset += 1) {
    const date = addDaysISO(start, offset);
    const count = counts.get(date) ?? 0;
    days.push({ date, count, level: contributionLevel(count) });
  }

  return {
    days,
    total: [...counts.values()].reduce((sum, count) => sum + count, 0),
    source: "events",
  };
}

export async function GET(request: Request) {
  const username = new URL(request.url).searchParams.get("username")?.trim() ?? "";

  if (!/^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/.test(username)) {
    return NextResponse.json({ error: "A valid GitHub username is required." }, { status: 400 });
  }

  try {
    const response = await fetch(
      `https://github.com/users/${encodeURIComponent(username)}/contributions`,
      {
        headers: GITHUB_HEADERS,
        cache: "force-cache",
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(8000),
      },
    );

    if (!response.ok) {
      throw new Error(`GitHub contribution page returned ${response.status}.`);
    }

    const html = await response.text();
    return NextResponse.json(parseContributionCalendar(html), {
      headers: { "Cache-Control": "s-maxage=3600, stale-while-revalidate=86400" },
    });
  } catch {
    try {
      const fallback = await getEventsFallback(username);
      return NextResponse.json(fallback, {
        headers: { "Cache-Control": "s-maxage=900, stale-while-revalidate=3600" },
      });
    } catch {
      return NextResponse.json(
        { error: "Contribution data is temporarily unavailable." },
        { status: 503 },
      );
    }
  }
}
