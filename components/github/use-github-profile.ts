"use client";

import { useEffect, useState } from "react";
import type {
  ContributionDay,
  ContributionSource,
  GitHubProfile,
  GitHubProfileData,
  GitHubProfileState,
  GitHubRepo,
} from "@/components/github/types";

const API_ROOT = "https://api.github.com";
const API_HEADERS: HeadersInit = {
  Accept: "application/vnd.github+json",
  "X-GitHub-Api-Version": "2022-11-28",
};

interface GitHubSearchResponse {
  total_count?: number;
}

interface ContributionApiPayload {
  days: ContributionDay[];
  total: number;
  source: "calendar" | "events";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isNullableString(value: unknown): value is string | null {
  return value === null || typeof value === "string";
}

function isGitHubProfile(value: unknown): value is GitHubProfile {
  if (!isRecord(value)) return false;
  return typeof value.login === "string"
    && isNullableString(value.name)
    && isNullableString(value.bio)
    && typeof value.avatar_url === "string"
    && typeof value.html_url === "string"
    && isNullableString(value.blog)
    && isNullableString(value.location)
    && isNullableString(value.company)
    && typeof value.public_repos === "number"
    && typeof value.followers === "number"
    && typeof value.following === "number"
    && typeof value.created_at === "string"
    && isNullableString(value.twitter_username);
}

function isGitHubRepo(value: unknown): value is GitHubRepo {
  if (!isRecord(value)) return false;
  return typeof value.id === "number"
    && typeof value.name === "string"
    && typeof value.full_name === "string"
    && isNullableString(value.description)
    && typeof value.html_url === "string"
    && isNullableString(value.homepage)
    && isNullableString(value.language)
    && typeof value.stargazers_count === "number"
    && typeof value.forks_count === "number"
    && typeof value.updated_at === "string"
    && typeof value.archived === "boolean";
}

function isGitHubRepoArray(value: unknown): value is GitHubRepo[] {
  if (!Array.isArray(value)) return false;
  const items: unknown[] = value;
  return items.every(isGitHubRepo);
}

function isGitHubSearchResponse(value: unknown): value is GitHubSearchResponse {
  return isRecord(value)
    && (value.total_count === undefined || typeof value.total_count === "number");
}

function isContributionDay(value: unknown): value is { date: string; count: number; level: number } {
  if (!isRecord(value)) return false;
  return typeof value.date === "string"
    && /^\d{4}-\d{2}-\d{2}$/.test(value.date)
    && typeof value.count === "number"
    && Number.isFinite(value.count)
    && typeof value.level === "number"
    && Number.isFinite(value.level);
}

function isContributionPayload(value: unknown): value is ContributionApiPayload {
  if (!isRecord(value) || !Array.isArray(value.days)) return false;
  const days: unknown[] = value.days;
  return typeof value.total === "number"
    && Number.isFinite(value.total)
    && (value.source === "calendar" || value.source === "events")
    && days.every(isContributionDay);
}

async function githubJson(url: string, signal: AbortSignal): Promise<unknown> {
  const response = await fetch(url, {
    headers: API_HEADERS,
    signal,
    cache: "no-store",
  });

  if (!response.ok) {
    if (response.status === 404) throw new Error("That GitHub username could not be found.");
    if (response.status === 403 || response.status === 429) {
      const resetAt = response.headers.get("x-ratelimit-reset");
      const retry = resetAt
        ? ` Try again after ${new Date(Number(resetAt) * 1000).toLocaleTimeString()}.`
        : " Try again later.";
      throw new Error(`GitHub API rate limit reached.${retry}`);
    }
    throw new Error(`GitHub returned ${response.status} ${response.statusText}.`);
  }

  return response.json() as Promise<unknown>;
}

async function fetchContributions(
  username: string,
  signal: AbortSignal,
): Promise<{ days: ContributionDay[]; total: number; source: ContributionSource }> {
  try {
    const response = await fetch(`/api/contributions?username=${encodeURIComponent(username)}`, {
      signal,
      cache: "no-store",
    });

    if (!response.ok) {
      return { days: [], total: 0, source: "unavailable" };
    }

    const payload: unknown = await response.json();
    if (!isContributionPayload(payload)) {
      return { days: [], total: 0, source: "unavailable" };
    }

    const days = payload.days.map((day) => ({
      date: day.date,
      count: Math.max(0, Math.trunc(day.count)),
      level: Math.min(4, Math.max(0, Math.trunc(day.level))),
    }));

    return { days, total: Math.max(0, Math.trunc(payload.total)), source: payload.source };
  } catch (error: unknown) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    return { days: [], total: 0, source: "unavailable" };
  }
}

export function useGitHubProfile(username: string): GitHubProfileState {
  const [state, setState] = useState<GitHubProfileState>({
    status: "loading",
    data: null,
    error: null,
  });

  useEffect(() => {
    const controller = new AbortController();
    const cleanUsername = username.trim();

    if (!cleanUsername) {
      setState({
        status: "error",
        data: null,
        error: "Set NEXT_PUBLIC_GITHUB_USERNAME to a valid username.",
      });
      return () => controller.abort();
    }

    setState({ status: "loading", data: null, error: null });

    const encoded = encodeURIComponent(cleanUsername);
    const searchUrl = (query: string): string =>
      `${API_ROOT}/search/issues?q=${encodeURIComponent(`type:pr author:${cleanUsername} ${query}`)}&per_page=1`;

    Promise.all([
      githubJson(`${API_ROOT}/users/${encoded}`, controller.signal),
      githubJson(`${API_ROOT}/users/${encoded}/repos?type=owner&sort=updated&per_page=100`, controller.signal),
      githubJson(searchUrl("is:open"), controller.signal),
      githubJson(searchUrl("is:merged"), controller.signal),
      githubJson(searchUrl("is:closed is:unmerged"), controller.signal),
      fetchContributions(cleanUsername, controller.signal),
    ])
      .then(([profileValue, repositoriesValue, openValue, mergedValue, closedValue, contributionResult]) => {
        if (controller.signal.aborted) return;
        if (!isGitHubProfile(profileValue)) throw new Error("GitHub returned an invalid profile response.");
        if (!isGitHubRepoArray(repositoriesValue)) {
          throw new Error("GitHub returned an invalid repository response.");
        }
        if (!isGitHubSearchResponse(openValue)
          || !isGitHubSearchResponse(mergedValue)
          || !isGitHubSearchResponse(closedValue)) {
          throw new Error("GitHub returned an invalid pull request response.");
        }

        const profile = profileValue;
        const allRepos = repositoriesValue;
        const openPrs = openValue;
        const mergedPrs = mergedValue;
        const closedPrs = closedValue;
        const repos = [...allRepos]
          .filter((repo) => !repo.archived)
          .sort((left, right) => {
            const starsDifference = right.stargazers_count - left.stargazers_count;
            return starsDifference !== 0
              ? starsDifference
              : Date.parse(right.updated_at) - Date.parse(left.updated_at);
          })
          .slice(0, 6);

        const data: GitHubProfileData = {
          profile,
          repos,
          pullRequests: {
            open: openPrs.total_count ?? 0,
            merged: mergedPrs.total_count ?? 0,
            closed: closedPrs.total_count ?? 0,
          },
          contributions: contributionResult.days,
          contributionTotal: contributionResult.total,
          contributionSource: contributionResult.source,
          fetchedAt: new Date().toISOString(),
        };

        setState({ status: "success", data, error: null });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setState({
          status: "error",
          data: null,
          error: error instanceof Error ? error.message : "Unable to load this GitHub profile.",
        });
      });

    return () => controller.abort();
  }, [username]);

  return state;
}
