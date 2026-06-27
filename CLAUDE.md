# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev          # start dev server (localhost:5173)
npm run build        # production build → dist/
npx firebase deploy  # deploy to Firebase Hosting (must be logged in)
```

No test suite exists. Verify changes by running `npm run dev` and testing in the browser.

## Project overview

LAN-party tournament webapp for annual gatherings at **RapidLan** in Velen.  
Two fixed clans: **KKK** (Kuhl Kids Klub, 7 players) vs **AE** (Alpha Erpel, 5 players).  
PC-only — no mobile optimization needed.  
No auth — Firestore rules are open (`allow read, write: if true`) so all LAN attendees can act as referees.

## Architecture

**Stack:** React 18 + Vite 5 + Tailwind CSS v3 + Firebase (Firestore + Hosting).  
**Fonts:** Orbitron (`font-gaming`) for headers/labels, Rajdhani (`font-ui`) for UI text — loaded via Google Fonts.

### Data layer

All persistent state lives in Firestore, synced in real-time via `onSnapshot`. Two collections:

- `tournaments` — one document per tournament with embedded `bracket` or `ranking` array
- `settings/scoring` — single document holding the current scoring config

**Firestore data model:**

```js
// tournaments/{id}
{
  gameName: 'Counter-Strike',
  format: '1v1' | 'ffa',
  status: 'active' | 'done' | 'deleted',
  date: Timestamp,
  participants: [{ id, name, clan }],
  champion: string | null,          // only when status:'done'

  // format:'1v1' only:
  bracket: {
    size: number,                   // next power of two
    rounds: [[{ a, b, winner }]]    // a/b/winner = participant.id or null (bye)
  },

  // format:'ffa' only:
  ranking: string[]                 // participant.id sorted by placement
}

// settings/scoring
{
  bracket: { champion, finalist, semifinal, participant },
  ffa: number[],        // 6 elements
  ffaDefault: number,
  matchWinBonus: number,
  gameMultipliers: { shooter, sport, racing, party }
}
```

Deleting a tournament sets `status: 'deleted'` (soft delete); `useTournaments()` filters these out.

### Engine layer (pure JS, no Firebase)

- `src/engine/bracket.js` — `createBracket`, `recompute`, `toggleWinner`, `getChampion`, `roundLabel`. `toggleWinner` deep-copies the bracket, flips a winner, calls `recompute` to propagate winners up all rounds. Byes = `null` slots.
- `src/engine/stats.js` — `deriveStats(tournaments, scoring)` calculates per-player stats from finished tournaments. `deriveClanScore(players)` sums points by clan. Never hardcode scoring — always takes `scoring` as parameter.

### Hook layer

- `src/hooks/useFirestore.js` — `useTournaments()` provides all tournament CRUD + real-time sync.
- `src/hooks/useSettings.js` — syncs `settings/scoring`, merges against `DEFAULT_SCORING` defaults.

### Context

`SettingsContext` wraps the app so any component can call `useScoring()` to read/write scoring config without prop-drilling.

### Config (`src/config/index.js`)

Single source of truth for players, clans, games, formats, and default scoring.  
Player `id === name` (names are unique).  
When adding/removing players or games, **update only this file**.

**Players — KKK:** Mobsi, Kim, Chief, Mosel, Nösi, Paul, Alex  
**Players — AE:** Tobi, Rene, Hoppe, Jere, Melle  
**Games:** Counter-Strike (shooter), Overwatch (shooter), Rocket League (sport), Mario Kart (racing), Golf It! (racing), Gartic Phone (party), Pummel Party (party)

### Routing (React Router v6)

Layout shell at `/`, nested pages:

| Route | Component | Description |
|---|---|---|
| `/` | Home | ClanWarBar, active tournaments, top-5 season ranking, discipline kings, recent results |
| `/tournament` | TournamentPage | List all tournaments + create new |
| `/tournament/:id` | TournamentPage | Bracket view or FFA editor for a specific tournament |
| `/players` | PlayersPage | Player cards + sortable stats table + random team generator |
| `/players/:id` | PlayerProfilePage | Individual player stats, game breakdown, tournament history |
| `/history` | HistoryPage | Finished tournaments, expandable with readonly bracket |
| `/roster` | RosterPage | Players, games, live scoring overview |
| `/settings` | SettingsPage | Scoring system config (Firestore-synced, 600ms debounce auto-save) |
| `/beamer` | BeamerPage | Full-screen beamer mode — auto-rotates Clan War / Rankings / Kings / active brackets every 20s. Lives **outside** the Layout (no nav). Keyboard ← → or click to advance. |

### Component overview

```
src/components/
├── Layout.jsx        ← Nav header + Outlet (includes Beamer button)
├── ClanWarBar.jsx    ← KKK vs AE points bar + expandable per-game win breakdown
├── BracketView.jsx   ← Renders bracket rounds, confetti trigger, finish button
├── MatchCard.jsx     ← Single match — clickable, toggle winner
├── FFAEditor.jsx     ← Placement editor for party games (▲/▼ arrows)
├── PlayerCard.jsx    ← Player profile card with stats (links to /players/:id)
└── Confetti.jsx      ← Confetti animation (clan colors + gold)
```

### Tailwind theme

Custom design tokens in `tailwind.config.js`:

| Token | Value |
|---|---|
| `bg-surface` | `#18181B` |
| `bg-card` | `#27272A` |
| `border-border` | `#3F3F46` |
| Background | `#09090B` (zinc-950) |
| KKK color | `#38bdf8` (sky-400) |
| AE color | `#fb923c` (orange-400) |

### Scoring system

Configurable via SettingsPage, stored in Firestore `settings/scoring`, defaults in `src/config/index.js`:

```js
DEFAULT_SCORING = {
  bracket: { champion: 10, finalist: 6, semifinal: 3, participant: 1 },
  ffa: [10, 6, 4, 2, 1, 1],   // positions 1–6
  ffaDefault: 1,                // position 7+
  matchWinBonus: 0,
  gameMultipliers: { shooter: 1, sport: 1, racing: 1, party: 1 },
}
```

### Deployment

`npm run build` then `npx firebase deploy`. Firebase project: `rapidlan`. Config in `src/firebase.js` (credentials already filled in).

## Known bugs

_(none currently)_

## Feature backlog

See **[FEATURE_BRAINSTORMING.md](./FEATURE_BRAINSTORMING.md)** for the full prioritized backlog with checkboxes.

Quick summary of remaining items (top priority first):
- **Team bracket:** Format `'team'` (participants = teams with `memberIds`) — planned but not built.
- **Custom team sizes:** Flexible XvX formats beyond 1v1 and FFA.
- **CI/CD:** GitHub Action → `firebase deploy` on push to main.
- **Beamer enhancements:** Echtzeit-Flash, Match-Alert, Live-Ticker-Laufband.
- **Player profile extras:** Angstgegner, Ewiger Rivale, Formkurve — see profile page.
- **Badges & Achievements, Salz-Barometer, Wettsystem** — see FEATURE_BRAINSTORMING.md.

## Completed roadmap items

- **Beamer mode** (`/beamer`) — full-screen, auto-rotates between Clan War, Season Rankings, Discipline Kings, and active brackets every 20s. Click or ← → to advance manually.
- **Random team generator** — on `/players`, the "🎲 Teams" button randomly splits the player pool into two teams.
- **Player profile pages** (`/players/:id`) — individual stats, per-game win breakdown, tournament history, Formkurve, Angstgegner, Ewiger Rivale.
- **Game management UI** — add/remove games via UI on `/roster`; stored in Firestore `settings/games`, seeded from config.
- **Clan-War-Bar depth** — "▼ Spielübersicht" toggle shows per-game wins per clan with mini progress bars.
- **Tournament creation hang** — fixed: `CreateForm` now catches Firestore errors, resets the button, and shows the error message inline.
