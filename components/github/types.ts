export interface GitHubProfile {
  login: string;
  name: string | null;
  bio: string | null;
  avatar_url: string;
  html_url: string;
  blog: string | null;
  location: string | null;
  company: string | null;
  public_repos: number;
  followers: number;
  following: number;
  created_at: string;
  twitter_username: string | null;
}

export interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  updated_at: string;
  archived: boolean;
}

export interface ContributionDay {
  date: string;
  count: number;
  level: number;
}

export type ContributionSource = "calendar" | "events" | "unavailable";

export interface GitHubProfileData {
  profile: GitHubProfile;
  repos: GitHubRepo[];
  pullRequests: {
    open: number;
    merged: number;
    closed: number;
  };
  contributions: ContributionDay[];
  contributionTotal: number;
  contributionSource: ContributionSource;
  fetchedAt: string;
}

export type GitHubProfileState =
  | { status: "loading"; data: null; error: null }
  | { status: "error"; data: null; error: string }
  | { status: "success"; data: GitHubProfileData; error: null };
