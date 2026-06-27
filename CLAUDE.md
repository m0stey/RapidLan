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

All persistent state lives in Firestore, synced in real-time via `onSnapshot`. Collections:

- `tournaments` — one document per tournament with embedded `bracket` or `ranking` array
- `settings/scoring` — single document holding the current scoring config
- `settings/drinks` — `{ [playerId]: { koffein: N, promille: N } }` for the drink tracker
- `settings/coins` — `{ [playerId]: number }` Velen-Coins balances (default 100)
- `settings/games` — game list (seeded from config, editable via UI)
- `bets` — collection of betting records
- `chats/{tournamentId}/messages` — real-time trash-talk chat; each message: `{ senderName, clan, text, timestamp }`. Last 40 messages loaded.
- `mvpVotes/{tournamentId}` — one document per tournament; `{ [voterId]: votedForId }` (one vote per player, last-write-wins)

**Firestore data model:**

```js
// tournaments/{id}
{
  gameName: 'Counter-Strike',
  format: '1v1' | 'ffa' | '2v2' | '3v3' | '5v5' | '6v6',
  status: 'active' | 'done' | 'deleted',
  date: Timestamp,
  completedAt: Timestamp,       // set when status → 'done'
  participants: [{ id, name, clan }],
  champion: string | null,      // only when status:'done'
  saltyVotes: number,           // Salz-Barometer votes

  // bracket formats (1v1, 2v2, 3v3, 5v5, 6v6):
  bracket: {
    size: number,               // next power of two
    rounds: [[{ a, b, winner }]] // a/b/winner = participant.id or null (bye)
  },

  // format:'ffa' only:
  ranking: string[]             // participant.id sorted by placement
}

// bets/{id}
{
  playerId: string,
  tournamentId: string,
  side: string,       // clan name ('KKK'/'AE') or player id
  amount: number,
  status: 'open' | 'won' | 'lost',
  createdAt: Timestamp,
}
```

Deleting a tournament sets `status: 'deleted'` (soft delete); `useTournaments()` filters these out.  
`bracket.rounds` is stored as a Firestore map `{"0":[…],"1":[…]}` (Firestore forbids nested arrays) and deserialized back to array-of-arrays on read.

### Engine layer (pure JS, no Firebase)

- `src/engine/bracket.js` — `createBracket`, `recompute`, `toggleWinner`, `getChampion`, `roundLabel`. `toggleWinner` deep-copies the bracket, flips a winner, calls `recompute` to propagate winners up all rounds. Byes = `null` slots.
- `src/engine/stats.js` — `deriveStats(tournaments, scoring)` calculates per-player stats from finished tournaments. `deriveClanScore(players)` sums points by clan. `deriveElo(tournaments)` computes K=32 Elo ratings (start 1000) from all bracket + FFA pair comparisons. `deriveSleepDeficit(tournaments, players)` ranks players by their latest `completedAt` timestamp. Never hardcode scoring — always takes `scoring` as parameter.

### Hook layer

- `src/hooks/useFirestore.js` — `useTournaments()` provides all tournament CRUD + real-time sync. `useDrinks()` provides the drink tracker (addDrink, resetPlayer, resetAll).
- `src/hooks/useSettings.js` — syncs `settings/scoring`, merges against `DEFAULT_SCORING` defaults.
- `src/hooks/useGames.js` — syncs `settings/games`, provides addGame/removeGame.
- `src/hooks/useCoins.js` — syncs `settings/coins` + `bets` collection; provides placeBet, settleBets, giveCoinsTo.
- `src/hooks/useChat.js` — real-time chat per tournament stored in `chats/{tournamentId}/messages`.
- `src/hooks/useMvpVoting.js` — MVP votes stored in `mvpVotes/{tournamentId}`.

### Context

- `SettingsContext` — wraps the app so any component can call `useScoring()` to read/write scoring config.
- `GamesContext` — wraps the app so any component can call `useGames()` to access the live game list without prop-drilling.

### Config (`src/config/index.js`)

Single source of truth for players, clans, games, formats, and default scoring.  
Player `id === name` (names are unique).  
When adding/removing players or games, **update only this file** (games are also editable via UI on `/roster`).

**Players — KKK:** Mobsi, Kim, Chief, Mosel, Nösi, Paul, Alex  
**Players — AE:** Tobi, Rene, Hoppe, Jere, Melle  
**Games:** Counter-Strike (shooter), Overwatch (shooter), Rocket League (sport), Mario Kart (racing), Golf It! (racing), Gartic Phone (party), Pummel Party (party)

### Routing (React Router v6)

Layout shell at `/`, nested pages:

| Route | Component | Description |
|---|---|---|
| `/` | Home | ClanWarBar, active tournaments, top-5 season ranking, discipline kings, Elo ranking, Salz-Barometer, sleep deficit, recent results |
| `/tournament` | TournamentPage | List all tournaments + create new |
| `/tournament/:id` | TournamentPage | Bracket view or FFA editor for a specific tournament + chat + MVP voting + Salz vote |
| `/players` | PlayersPage | Player cards + sortable stats table + random team generator + Wheel of Punishment + drink tracker + Putz-Roulette |
| `/players/:id` | PlayerProfilePage | Individual stats, game breakdown, Elo, tournament history, Formkurve, Angstgegner, Ewiger Rivale, Duo-Synergie, Rampage badge |
| `/history` | HistoryPage | Finished tournaments, expandable with readonly bracket |
| `/roster` | RosterPage | Players, games (add/remove via UI), live scoring overview |
| `/settings` | SettingsPage | Scoring config (Firestore-synced, 600ms debounce auto-save) + JSON export |
| `/coins` | CoinsPage | Velen-Coins leaderboard + place bets on clan or player + admin reset |
| `/beamer` | BeamerPage | Full-screen beamer mode — auto-rotates Clan War / Rankings / Kings / active brackets every 20s. Lives **outside** the Layout (no nav). Keyboard ← → or click to advance. ESC closes Champion-Overlay or exits to `/`. Echtzeit-Flash on bracket change. Champion-Overlay on tournament finish. Live-Ticker-Laufband at the bottom. |

### Component overview

```
src/components/
├── Layout.jsx        ← Collapsible sidebar nav + sticky ClanWar header (includes Beamer link)
├── ClanWarBar.jsx    ← KKK vs AE points bar + expandable per-game win breakdown
├── BracketView.jsx   ← Renders bracket rounds, confetti trigger, finish button, Angstgegner-Match banner
├── MatchCard.jsx     ← Single match — clickable, toggle winner
├── FFAEditor.jsx     ← Placement editor for party games (▲/▼ arrows)
├── ChatBox.jsx       ← Real-time trash-talk chat under each tournament bracket (preset buttons: gg, Bot, Salt…)
├── MvpVoting.jsx     ← MVP voting panel on finished tournaments (own clan locked out, real-time counts)
├── PlayerCard.jsx    ← Player profile card with stats (links to /players/:id)
├── PageHero.jsx      ← Reusable page hero header with title + subtitle
├── PageShell.jsx     ← Reusable page layout wrapper
├── Panel.jsx         ← Reusable card/panel component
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

The `data-clan` attribute on `<html>` switches CSS custom property `--clan-primary` to KKK-blue, AE-orange, or neutral-purple based on the current clan war leader.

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

Remaining items (top priority first):
- **Spieler via UI verwalten** — adding/removing players still requires editing `src/config/index.js` manually.
- **Admin-PIN-Sperre** — 4-digit PIN in the client to protect against accidental/troll inputs.
- **CI/CD** — GitHub Action → `npx firebase deploy` on push to main.
- **Score-data-dependent badges** — Choker, Bot-Modus, Die Mauer, Last Second Hero, Friendly Fire King, Comeback-Rating, Tilted-Kurve — all need per-match score tracking which isn't implemented.
- **Clan-Verräter-Modus** — secret feature: temporarily score points for the enemy clan.

## Completed features

- **Beamer mode** (`/beamer`) — auto-rotates, Echtzeit-Flash on bracket changes, Champion-Overlay on finish, Live-Ticker-Laufband.
- **Team brackets** — 2v2, 3v3, 5v5, 6v6 formats fully working.
- **Random team generator** — on `/players`, the "🎲 Teams" button randomly splits the player pool.
- **Player profile pages** (`/players/:id`) — Elo, Formkurve, Angstgegner, Ewiger Rivale, Duo-Synergie, Rampage badge.
- **Game management UI** — add/remove games via UI on `/roster`; stored in Firestore `settings/games`.
- **Clan-War-Bar depth** — expandable per-game win breakdown with mini progress bars.
- **Secret Elo-Rating** — K=32, start 1000; shown on player profile + Home Elo ranking.
- **Schlaf-Defizit-Ranking** — ranks by latest `completedAt` timestamp; shown on Home dashboard.
- **Nemesis-Radar** — ⚔️ ANGSTGEGNER-MATCH banner on bracket cards when a player faces their statistical nemesis.
- **Salz-Barometer** — 🌶️ vote button on tournament detail; total + saltiest tournament shown on Home.
- **MVP Voting** — 🏆 on finished tournaments; own clan locked out; real-time vote counts.
- **Live-Chat / Trash-Talk-Shoutbox** — 💬 real-time chat under each tournament bracket with preset buttons.
- **Velen-Coins Wettsystem** — 💰 full betting system: leaderboard, bet on clan or player, auto-settlement, admin reset; route `/coins`.
- **Wheel of Punishment** — ⚡ random punishment spinner for the tournament loser on `/players`.
- **Koffein- & Promille-Tracker** — ☕/🍺 per-player tap counters on `/players`, Firestore-synced.
- **Putz-Roulette** — 🧹 animated roulette on `/players` to pick who cleans up after LAN.
- **Clan-Theme-Umschalter** — accent color switches automatically based on the leading clan.
- **JSON-Export** — full season backup as JSON; available on the Settings page.
- **Rampage badge** — 🔥 RAMPAGE ×N shown in player profile for active win streaks ≥ 2.
- **Duo-Synergie** — shows each player's best FFA partner (shared top-3 placements).
- **Tournament-Erstellung hang** — fixed: CreateForm catches Firestore errors and resets properly.
