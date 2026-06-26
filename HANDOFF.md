# RapidLan — Session Handoff

> Lies diese Datei zu Beginn der nächsten Session komplett, bevor du Code anfasst.

---

## Was ist dieses Projekt?

LAN-Party-Turnier-Webapp für eine jährliche Zusammenkunft im Gaminghaus **RapidLan** in Velen.
Zwei feste Clans: **KKK** (Kuhl Kids Klub, 7 Spieler) vs **AE** (Alpha Erpel, 5 Spieler).
Gebaut für PC-Browser, keine Mobile-Optimierung nötig. Jeder am PC kann als Schiedsrichter agieren (Echtzeit via Firestore).

---

## Tech-Stack

| Was | Womit |
|---|---|
| Frontend | React 18 + Vite 5 |
| Styling | Tailwind CSS v3 |
| Datenbank | Firebase Firestore (Echtzeit) |
| Hosting | Firebase Hosting |
| Fonts | Orbitron (Gaming-Titel) + Rajdhani (UI-Text) via Google Fonts |

**Firebase-Projekt:** `rapidlan` — Credentials sind bereits in `src/firebase.js` eingetragen.
**Firestore-Regeln:** Test-Mode (allow read/write: if true) — für die LAN ausreichend.

---

## Aktueller Stand — was funktioniert

Alles baut clean (`npm run build` läuft ohne Fehler). Dev-Server: `npm run dev`.

### Seiten (React Router)

| Route | Seite | Was sie tut |
|---|---|---|
| `/` | Home | Clan-War-Bar, aktive Turniere, Saison-Rangliste Top 5, Könige der Disziplinen, letzte Ergebnisse |
| `/tournament` | TournamentPage | Liste aller Turniere + „Neues Turnier" erstellen |
| `/tournament/:id` | TournamentPage | Bracket-Ansicht oder FFA-Editor für ein einzelnes Turnier |
| `/players` | PlayersPage | Spieler-Karten + sortierbare Tabelle mit Statistiken |
| `/history` | HistoryPage | Abgeschlossene Turniere, aufklappbar mit Bracket-Readonly-Ansicht |
| `/roster` | RosterPage | Spielerliste, Spiele, Punktesystem-Übersicht (live aus Settings) |
| `/settings` | SettingsPage | **Modular konfigurierbares Punktesystem** (siehe unten) |

### Features

- **Bracket-Format (1v1):** Single Elimination, seedOrder-Seeding (Top-Seeds auf gegenüberliegenden Seiten), Freilose automatisch. Sieger klicken zum Setzen — nochmal klicken zum Rückgängig machen (`toggleWinner` + `recompute`).
- **FFA-Format:** Platzierung per ▲/▼-Pfeilen sortieren, dann abschließen.
- **Firestore-Echtzeit:** Alle Clients sehen Änderungen sofort. `useTournaments()` und `useSettings()` sind onSnapshot-Hooks.
- **Konfetti:** Fliegt bei Champion-Krönung (Clan-Farben + Gold).
- **Settings-Seite (NEU, letzte Implementierung):** Vollständig modular, speichert in Firestore `settings/scoring`. Änderungen propagieren live zu allen Clients über `SettingsContext`.

---

## Punktesystem (Settings-Seite)

Gespeichert in Firestore-Dokument: `settings/scoring`.
Gelesen via `useScoring()` aus `src/contexts/SettingsContext.jsx`.

Konfigurierbare Felder:

```js
{
  bracket: { champion: 10, finalist: 6, semifinal: 3, participant: 1 },
  ffa: [10, 6, 4, 2, 1, 1],   // Platz 1–6
  ffaDefault: 1,                // Platz 7+
  matchWinBonus: 0,             // Flacher Bonus je gewonnenem Bracket-Match
  gameMultipliers: { shooter: 1, sport: 1, racing: 1, party: 1 }
}
```

`deriveStats(tournaments, scoring)` in `src/engine/stats.js` nimmt das Scoring als Parameter — nie hardcoded.

---

## Dateistruktur

```
src/
├── config/index.js          ← Clans, Players, Games, DEFAULT_SCORING, MULTIPLIER_OPTIONS
├── engine/
│   ├── bracket.js           ← createBracket, recompute, toggleWinner, getChampion, roundLabel
│   └── stats.js             ← deriveStats(tournaments, scoring), deriveClanScore(players)
├── firebase.js              ← Firebase init (Credentials bereits drin)
├── hooks/
│   ├── useFirestore.js      ← useTournaments() — CRUD + onSnapshot
│   └── useSettings.js       ← useSettings() — liest/schreibt settings/scoring
├── contexts/
│   └── SettingsContext.jsx  ← SettingsProvider + useScoring() Hook
├── components/
│   ├── Layout.jsx           ← Nav-Header, Outlet
│   ├── ClanWarBar.jsx       ← KKK vs AE Punkte-Balken
│   ├── BracketView.jsx      ← Rendert Bracket-Runden, Konfetti-Trigger, Abschließen-Button
│   ├── MatchCard.jsx        ← Einzelner Match — klickbar, toggle-fähig
│   ├── FFAEditor.jsx        ← Platzierungs-Editor für Party-Games
│   ├── PlayerCard.jsx       ← Spieler-Profilkarte mit Stats
│   └── Confetti.jsx         ← Konfetti-Animation
├── pages/
│   ├── Home.jsx
│   ├── TournamentPage.jsx   ← CreateForm + TournamentDetail (Bracket oder FFA)
│   ├── PlayersPage.jsx      ← Cards + sortierbare Tabelle
│   ├── HistoryPage.jsx      ← Readonly-Brackets, Delete
│   ├── RosterPage.jsx       ← Spieler + Spiele + live Punktesystem
│   └── SettingsPage.jsx     ← Stepper UI, Auto-Save (600ms debounce)
└── App.jsx                  ← Routes + SettingsProvider wrapper
```

---

## Firestore-Datenmodell

### Collection: `tournaments`

```js
{
  gameName: 'Counter-Strike',       // string — Name aus GAMES config
  format: '1v1' | 'ffa',
  status: 'active' | 'done' | 'deleted',
  date: Timestamp,
  participants: [{ id, name, clan }],
  champion: string | null,          // nur bei status:'done'

  // Nur bei format:'1v1':
  bracket: {
    size: number,                   // nächste Zweierpotenz
    rounds: [[{ a, b, winner }]]    // a/b/winner = participant.id oder null
  },

  // Nur bei format:'ffa':
  ranking: string[]                 // participant.id, Reihenfolge = Platzierung
}
```

### Collection: `settings`

```js
// Dokument: 'scoring'
{
  bracket: { champion, finalist, semifinal, participant },
  ffa: number[],      // 6 Elemente
  ffaDefault: number,
  matchWinBonus: number,
  gameMultipliers: { shooter, sport, racing, party }
}
```

---

## Stammdaten (in `src/config/index.js`, nicht in Firestore)

**KKK:** Mobsi, Kim, Chief, Mosel, Nösi, Paul, Alex  
**AE:** Tobi, Rene, Hoppe, Jere, Melle

**Spiele:** Counter-Strike (shooter), Overwatch (shooter), Rocket League (sport), Mario Kart (racing), Golf It! (racing), Gartic Phone (party), Pummel Party (party)

---

## Farben / Theme

- Background: `#09090B` (zinc-950)
- Surface: `#18181B`, Card: `#27272A`, Border: `#3F3F46`
- **KKK:** `#38bdf8` (sky-400)
- **AE:** `#fb923c` (orange-400)
- Text primary: `#E4E4E7`, muted: `#71717A`
- Fonts: Orbitron (`font-gaming`), Rajdhani (`font-ui`)

---

## Was als Nächstes sinnvoll wäre (Roadmap-Ideen)

- **Team-Bracket:** Format `'team'` war geplant (Teilnehmer = Teams mit `memberIds`) — noch nicht implementiert.
- **Beamer-Modus:** Dedizierte `/beamer`-Route, großer Screen, rotiert durch Bracket + Rangliste.
- **Clan-War-Leiste mehr Substanz:** z.B. Gesamtsiege pro Game, historischer Verlauf.
- **Export/Import:** JSON-Backup einer ganzen Saison.
- **Spieler dynamisch verwalten:** Derzeit nur in config — Roster-Seite könnte Firestore-gestützte Verwaltung bekommen.
- **CI/CD:** GitHub Action → `firebase deploy` bei Push auf main.

---

## Befehle

```bash
npm run dev      # Lokaler Dev-Server (http://localhost:5173 oder 5174)
npm run build    # Production-Build nach /dist
npx firebase deploy   # Deploy auf Firebase Hosting (muss eingeloggt sein)
```
