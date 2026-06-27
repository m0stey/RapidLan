# RapidLan — Feature Backlog

Geordnete Ideensammlung. Prio-Reihenfolge von oben nach unten innerhalb jeder Kategorie.

---

## Bugs (zuerst fixen)

- [x] **Tournament-Erstellung hängt** — Button wechselt auf "Wird erstellt..." aber es passiert nichts danach. ✅ **Behoben**

---

## Quick Wins

- [ ] **Spieler hinzufügen/entfernen via UI** — derzeit nur über `src/config/index.js`. Roster-Seite mit Firestore-Unterstützung ausbauen.
- [x] **Spiele via UI verwalten** — Spiele hinzufügen/löschen ohne Code-Änderung. ✅ **Erledigt** (Roster-Seite)
- [x] **Custom Teamgrößen** — Statt nur 1v1 und FFA auch 2v2, 3v3, 5v5 usw. unterstützen. Teilnehmer = Teams mit `memberIds[]`. ✅ **Erledigt** — 2v2, 3v3, 5v5, 6v6 Team-Bracket vollständig implementiert (TournamentPage, BracketView, stats.js)
- [x] **Zufalls-Team-Generator** — Ein Klick würfelt faire durchgemischte Teams aus dem Spielerpool für Fun-Games. ✅ **Erledigt** (/players → 🎲 Teams)

---

## Beamer-Modus (Live-Screen)

Separate Route `/beamer` — für den großen Bildschirm während der LAN. Kein Nav-Header.

- [x] **Auto-Rotator** — Wechselt automatisch alle 20 Sekunden zwischen Turnierbaum, Gesamtrangliste und Stats-Übersicht. ✅ **Erledigt**
- [x] **Echtzeit-Flash** — Kurze Animation/Highlight, wenn auf einem anderen Gerät ein Ergebnis eingetragen wird (via Firestore onSnapshot). ✅ **Erledigt** — weißer Overlay-Flash bei Bracket-Änderung
- [x] **Match-Alert** — Große Vollbild-Einblendung, sobald ein Turnier abgeschlossen wird. ✅ **Erledigt** — Champion-Overlay mit Clan-Farbe, 6 Sek. sichtbar, per Klick/ESC schließbar
- [x] **Live-Ticker-Laufband** — Laufschrift am unteren Rand. ✅ **Erledigt** — scrollt Champions + Clan-Punktestand

---

## Spieler-Profile

- [x] **Individuelle Spielerseiten** — `/players/:id` mit eigener Seite pro Spieler. ✅ **Erledigt**
- [x] **Formkurve** — Letzte 5 Matches als farbige Kreise im Profil. ✅ **Erledigt**
- [x] **Angstgegner-Anzeige** — Zeigt jedem Spieler, gegen wen er statistisch die geringste Win-Rate hat. ✅ **Erledigt**
- [x] **Ewige Rivalen** — Automatisch berechnetes häufigstes Direktduell inkl. H2H-Score. ✅ **Erledigt**
- [x] **Duo-Synergie** — Welche zwei Spieler haben als Team die höchste FFA-Top-3-Rate? ✅ **Erledigt** — zeigt besten FFA-Partner ab 2 gemeinsamen Top-3-Platzierungen

---

## Statistik-Zentrum

- [x] **Secret Elo-Rating** — Übergreifendes Matchmaking-Rating aus allen Bracket-Matches + FFA-Paarvergleichen. ✅ **Erledigt** — K=32, Start 1000, sichtbar im Spielerprofil + Home-Dashboard als Elo-Ranking
- [x] **Schlaf-Defizit-Ranking** — Trackt anhand Match-Timestamps, wer am längsten durchmacht. ✅ **Erledigt** — 😴 Ranking auf der Startseite: zeigt wer zuletzt noch aktiv war, anhand `completedAt`-Timestamp der Turniere
- [ ] **Comeback-Rating** — Wer dreht nach hohem Rückstand die meisten Spiele noch? *(braucht Score-Daten pro Match — nicht getrackt)*
- [ ] **Die Tilted-Kurve** — Prozentualer Leistungsabfall nach Niederlage in Spiel 1 eines Best-of-3. *(braucht Score-Daten pro Match — nicht getrackt)*
- [x] **Nemesis-Radar** — Dashboard-Warnung vor Match-Beginn: "Achtung, dein Angstgegner!" ✅ **Erledigt** — ⚔️ ANGSTGEGNER-MATCH-Banner auf Bracket-Karten, wenn ein Spieler gegen seinen statistischen Angstgegner antritt

---

## Badges & Achievements (automatisch)

Vorsichtig rantasten — witzig, aber nicht verletzend.

- [x] **Rampage** — Aktuell höchste aktive Siegesserie. ✅ **Erledigt** — 🔥 RAMPAGE ×N Badge im Spielerprofil ab 2 aufeinanderfolgenden Siegen
- [ ] **Choker des Tages** — Hat eine hohe Führung (z.B. 4:1 in Rocket League) noch verspielt. *(braucht Score-Daten)*
- [ ] **Carry-Monster** — Höchste Win-Rate in Teamspielen trotz ständig wechselnder Mates.
- [ ] **Bot-Modus** — Im Gewinner-Team die schlechtesten individuellen Stats. *(braucht Score-Daten)*
- [ ] **Die Mauer** — Meiste Spiele ohne Gegentor (Rocket League / FIFA). *(braucht Score-Daten)*
- [ ] **Last Second Hero** — Sieg in der Overtime oder in der allerletzten Sekunde. *(braucht Score-Daten)*
- [ ] **Friendly Fire King** — Meiste Teamkills in CS. *(braucht Score-Daten)*
- [ ] **Der LAN-Schamane** — Verrückteste Comebacks initiiert.
- [ ] **Der Schmutz-Sieger** — Gewinnt das Match, hat aber mit Abstand die schlechtesten Stats. *(braucht Score-Daten)*

---

## Interaktive LAN-Features

- [x] **Salz-Barometer** — Voting-Button "War das Spiel salzig?" auf jeder Turnierseite → Träne von Velen auf der Startseite. ✅ **Erledigt** — 🌶️ Button auf Turnierdetail-Seite, Gesamt + salzigstes Turnier auf Home
- [x] **Anonymes MVP-Voting** — Nach großen Turnieren Abstimmung (eigener Clan gesperrt). ✅ **Erledigt** — 🏆 Voting-Panel auf abgeschlossenen Turnieren; eigener Clan gesperrt; Echtzeit-Zähler
- [x] **Live-Chat / Trash-Talk-Shoutbox** — Anonymes, kleines Chat-Modul unter dem Turnierbaum für schnellen Flame. ✅ **Erledigt** — 💬 Echtzeit-Chat unter jedem Turnierbaum mit Voreinstellungen (gg, Bot, Salt, Rematch, CARRY)
- [x] **Velen-Coins Wettsystem** — Jeder startet mit 100 Coins, kann vor Matches auf KKK oder AE setzen. ✅ **Erledigt** — 💰 Vollständiges Wett-System: Leaderboard, Wetten auf Clan oder Spieler, automatische Abrechnung, Admin-Reset; Route `/coins`
- [x] **Wheel of Punishment** — Digitales Glücksrad auf dem Beamer für Verlierer. ✅ **Erledigt** — ⚡ Strafenrad auf der Spieler-Seite, würfelt eine zufällige Strafe für den Turnierverlierer aus 12 lustigen Optionen
- [ ] **Clan-Verräter-Modus** — Geheimes Feature: temporär Punkte für den feindlichen Clan sammeln.
- [x] **Koffein- & Promille-Tracker** — Ein Tap pro Energy-Drink oder Bier. ✅ **Erledigt** — ☕/🍺 Counter pro Spieler auf der Spieler-Seite, Firestore-synchronisiert, Reset pro Spieler oder alle
- [x] **Putz-Roulette** — Nach der LAN lost die App aus, wer den Müll rausbringt. ✅ **Erledigt** — 🧹 animiertes Roulette auf der Spieler-Seite, scrollt durch alle Namen und stoppt dramatisch

---

## Technische Verbesserungen

- [x] **Clan-Theme-Umschalter** — App-Akzentfarbe wechselt automatisch je nach führendem Clan. ✅ **Erledigt** — `data-clan` auf `<html>`, CSS-Custom-Properties `--clan-primary` wechseln zwischen KKK-Blau, AE-Rot, Neutral-Lila
- [ ] **Admin-PIN-Sperre** — 4-stelliger Code im Client zum Schutz vor versehentlichen/trolligen Eingaben.
- [ ] **CI/CD** — GitHub Action → `npx firebase deploy` bei Push auf `main`.
- [x] **JSON-Export** — Backup einer ganzen Saison als JSON. ✅ **Erledigt** — auf Einstellungsseite, downloadet `rapidlan-DATUM.json`

---

## Notizen / Offene Fragen

- **Mobile:** Wir hängen eh den ganzen Tag vorm PC — Mobile-Ausbau ist Low-Prio. Evtl. nur witzig als Ping-Funktion ("Kim, du bist dran / hol Bier").
- **Livetracking Matchstats:** Schwer ohne konstanten manuellen Input. Badges/Stats, die einzelne Match-Stats (Kills, Damage) brauchen, sind abhängig davon. Diese Items sind mit *(braucht Score-Daten)* markiert.
- **Spielicons:** Aktuelle Emoji-Icons sind suboptimal. Custom PNGs über Spielname (z.B. `public/games/rocket-league.png`) wären besser.
