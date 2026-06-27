# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev       # start dev server (localhost:5173)
npm run build     # production build → dist/
npx firebase deploy  # deploy to Firebase Hosting
```

No test suite exists. Verify changes by running `npm run dev` and testing in the browser.

## Architecture

**Stack:** React 18 + Vite + Tailwind CSS + Firebase (Firestore + Hosting). No auth — Firestore rules are open (`allow read, write: if true`) so all LAN attendees can act as referees.

**Data layer:** All persistent state lives in Firestore, synced in real-time via `onSnapshot`. Two collections:
- `tournaments` — one document per tournament with embedded `bracket` or `ranking` array
- `settings/scoring` — single document holding the current scoring config

**Engine layer (pure JS, no Firebase):**
- `src/engine/bracket.js` — creates and mutates single-elimination brackets. `toggleWinner` deep-copies the bracket, flips a winner, then calls `recompute` to propagate winners up all rounds. Byes are represented as `null` slots.
- `src/engine/stats.js` — `deriveStats(tournaments, scoring)` calculates all per-player stats from finished tournaments. `deriveClanScore(players)` sums points by clan.

**Hook layer:**
- `src/hooks/useFirestore.js` — `useTournaments()` provides all tournament CRUD. Deleting a tournament sets `status: 'deleted'` (soft delete); the hook filters these out.
- `src/hooks/useSettings.js` — syncs `settings/scoring` document, merges against `DEFAULT_SCORING` defaults to handle missing fields.

**Context:** `SettingsContext` wraps the app so any component can call `useScoring()` to read/write the scoring config without prop-drilling.

**Config (`src/config/index.js`):** Single source of truth for players, clans, games, formats, and default scoring. Player `id === name` (names are unique). When adding/removing players or games, update this file only.

**Routing (React Router v6):** Layout shell at `/`, nested pages at `/tournament`, `/tournament/:id`, `/players`, `/history`, `/roster`, `/settings`.

**Tailwind theme:** Uses custom design tokens (`bg-surface`, `bg-card`, `border-border`) defined in `tailwind.config.js`. Clan colors: KKK = `sky-400`, AE = `orange-400`.

**Deployment:** `npm run build` then `npx firebase deploy`. Firebase project is `rapidlan`, config in `src/firebase.js`.
