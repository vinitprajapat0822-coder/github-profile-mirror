# GitHub Profile Mirror

A Next.js 16 App Router landing page that mirrors public GitHub profile data and includes a private, browser-local habit tracker.

## Stack

- Next.js 16 + React 19 + TypeScript
- Tailwind CSS v4.3 + shadcn/ui base-nova configuration
- Framer Motion, with local Magic UI-style and Aceternity-style components
- GitHub REST API using native `fetch`
- `react-activity-heatmap` for the private 365-day calendar
- `@molecule/app-habit-streak-card-react` for streak summary
- Lucide React icons
- `localStorage` only for tracker persistence; no tracker backend

## Setup

```bash
cp .env.example .env.local
npm install
npm run dev
```

Open <http://localhost:3000>.

To point the page at a different GitHub account, change `NEXT_PUBLIC_GITHUB_USERNAME` in `.env.local` and restart the dev server.

## Production checks

```bash
npm run typecheck
npm run lint
npm run build
npm start
```

## GitHub data

The client hook `useGitHubProfile(username)` reads the public user, repository, and PR search endpoints from `api.github.com`. It handles loading, error, 404, rate-limit and empty-repository states. Unauthenticated GitHub REST API requests are rate-limited, so avoid very frequent reloads.

GitHub's REST API does not expose the complete contribution calendar for a user profile. The contribution heatmap therefore reads the public `github-contributions-api.jogruber.de` endpoint; if that endpoint is unavailable, the profile and repository panels still render with a clear calendar fallback.

The repository panel shows up to six non-archived public repositories, sorted by stars and then recent update. The REST API does not expose pinned repositories, so this is not presented as a pinned-repository list.

## Local tracker

The tracker stores this shape in the current browser profile:

```ts
type TrackerEntry = { date: string; count: number };
type HabitTrackerData = { entries: TrackerEntry[] };
```

Storage key: `habit-tracker-data`.

- Mark Today increments the current local date's count.
- Current streak tolerates the current day being unmarked until the day ends; it anchors to today when marked, otherwise yesterday.
- Best streak counts consecutive active dates.
- Total completions is the sum of daily counts.
- Reset clears all entries in localStorage.

This is local-only storage, not encryption. Anyone who can access the same browser profile may be able to inspect or clear localStorage. Browser data can also be removed by clearing site data. Do not use the tracker for highly sensitive information.

## Component-library notes

- `gh-showcase` could not be verified as an installable public npm package during preparation. To keep `npm install` from failing on an unresolvable dependency, the project includes a local `<Showcase username="…" />` component with the same requested usage shape, backed by GitHub REST `fetch` calls.
- Magic UI and Aceternity UI distribute components as source through shadcn-compatible registries, not as required runtime packages. Registry aliases are configured in `components.json`. The page includes editable local source components for animated-gradient text, meteors, bento grid, spotlight, background beams, 3D tilt and glowing-border effects in `components/magic-ui/` and `components/aceternity/`.
- The Molecule streak-card package requires an i18n provider and a Tailwind ClassMap. These are configured in `components/providers/molecule-provider.tsx`. The tracker is deliberately a generic daily habit log; it should not be used to store highly sensitive information.

## Project structure

```text
app/
  globals.css
  layout.tsx
  page.tsx
components/
  aceternity/effects.tsx
  github/showcase.tsx
  github/use-github-profile.ts
  magic-ui/effects.tsx
  providers/molecule-provider.tsx
  tracker/habit-heatmap.tsx
  tracker/habit-tracker.tsx
  tracker/use-habit-tracker.ts
  ui/
lib/
  date.ts
  utils.ts
```
