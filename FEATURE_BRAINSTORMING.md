# RapidLan — Feature Backlog

Geordnete Ideensammlung. Prio-Reihenfolge von oben nach unten innerhalb jeder Kategorie.

---

## Bugs (zuerst fixen)

- [ ] **Tournament-Erstellung hängt** — Button wechselt auf "Wird erstellt..." aber es passiert nichts danach. Reproduzierbar auf localhost und auf rapidlan.web.app. Vermutlich Firestore-Write-Fehler → Browser-Console checken.

---

## Quick Wins (nächste Session)

- [ ] **Spieler hinzufügen/entfernen via UI** — derzeit nur über `src/config/index.js`. Roster-Seite mit Firestore-Unterstützung ausbauen.
- [ ] **Spiele via UI verwalten** — Spiele hinzufügen/löschen ohne Code-Änderung. Custom PNG-Icons über Spielname laden (z.B. `public/games/counter-strike.png`).
- [ ] **Custom Teamgrößen** — Statt nur 1v1 und FFA auch 2v2, 3v3, 5v5 usw. unterstützen. Teilnehmer = Teams mit `memberIds[]`.
- [ ] **Zufalls-Team-Generator** — Ein Klick würfelt faire durchgemischte Teams aus dem Spielerpool für Fun-Games.

---

## Beamer-Modus (Live-Screen)

Separate Route `/beamer` — für den großen Bildschirm während der LAN. Kein Nav-Header.

- [ ] **Auto-Rotator** — Wechselt automatisch alle 20 Sekunden zwischen Turnierbaum, Gesamtrangliste und Stats-Übersicht.
- [ ] **Echtzeit-Flash** — Kurze Animation/Highlight, wenn auf einem anderen Gerät ein Ergebnis eingetragen wird (via Firestore onSnapshot).
- [ ] **Match-Alert** — Große Vollbild-Einblendung, sobald ein Finale startet oder ein Turnier abgeschlossen wird.
- [ ] **Live-Ticker-Laufband** — Laufschrift am unteren Rand (z.B. "Mobsi rasiert in Counter-Strike").

---

## Spieler-Profile

- [ ] **Individuelle Spielerseiten** — `/players/:id` mit eigener Seite pro Spieler (Formkurve, H2H-Stats, Badges, Lieblingsspiel).
- [ ] **Formkurve** — Letzte 5 Matches als farbige Kreise im Profil (grün = Sieg, rot = Niederlage).
- [ ] **Angstgegner-Anzeige** — Zeigt jedem Spieler, gegen wen er statistisch die geringste Win-Rate hat.
- [ ] **Ewige Rivalen** — Automatisch berechnetes häufigstes Direktduell inkl. H2H-Score (z.B. Kim vs. Tobi 3–2).
- [ ] **Duo-Synergie** — Welche zwei Spieler haben als Team die höchste Win-Rate (auch Clan-übergreifend)?

---

## Statistik-Zentrum

- [ ] **Secret Elo-Rating** — Übergreifendes, game-unabhängiges Matchmaking-Rating → beweist am Ende den wahren LAN-Gott mathematisch.
- [ ] **Schlaf-Defizit-Ranking** — Trackt anhand Match-Timestamps, wer am längsten durchmacht.
- [ ] **Comeback-Rating** — Wer dreht nach hohem Rückstand die meisten Spiele noch?
- [ ] **Die Tilted-Kurve** — Prozentualer Leistungsabfall eines Spielers, nachdem er Match 1 eines Best-of-3 verloren hat.
- [ ] **Nemesis-Radar** — Dashboard-Warnung vor Match-Beginn: "Achtung, dein Angstgegner!"

---

## Badges & Achievements (automatisch)

Vorsichtig rantasten — witzig, aber nicht verletzend.

- [ ] **Rampage** — Aktuell höchste aktive Siegesserie.
- [ ] **Choker des Tages** — Hat eine hohe Führung (z.B. 4:1 in Rocket League) noch verspielt.
- [ ] **Carry-Monster** — Höchste Win-Rate in Teamspielen trotz ständig wechselnder Mates.
- [ ] **Bot-Modus** — Im Gewinner-Team die schlechtesten individuellen Stats.
- [ ] **Die Mauer** — Meiste Spiele ohne Gegentor (Rocket League / FIFA).
- [ ] **Last Second Hero** — Sieg in der Overtime oder in der allerletzten Sekunde.
- [ ] **Friendly Fire King** — Meiste Teamkills in CS.
- [ ] **Der LAN-Schamane** — Verrückteste Comebacks initiiert.
- [ ] **Der Schmutz-Sieger** — Gewinnt das Match, hat aber mit Abstand die schlechtesten Stats.

---

## Interaktive LAN-Features

- [ ] **Salz-Barometer** — Nach jedem Match ein Voting-Button: "War das Spiel salzig?" → generiert die "Träne von Velen".
- [ ] **Anonymes MVP-Voting** — Nach großen Turnieren Abstimmung (eigener Clan gesperrt).
- [ ] **Live-Chat / Trash-Talk-Shoutbox** — Anonymes, kleines Chat-Modul unter dem Turnierbaum für schnellen Flame.
- [ ] **Velen-Coins Wettsystem** — Jeder startet mit 100 Coins, kann vor Matches auf KKK oder AE setzen. Täglich ein kleines Plus. Coins auch durch LAN-Arbeit (Spülmaschine ausräumen o.ä.) verdienen.
- [ ] **Wheel of Punishment** — Digitales Glücksrad auf dem Beamer für Verlierer: "Getränke holen", "Maus invertieren", "Runde aussetzen" usw.
- [ ] **Clan-Verräter-Modus** — Geheimes Feature: für die Dauer eines Fun-Games temporär Punkte für den feindlichen Clan sammeln.
- [ ] **Koffein- & Promille-Tracker** — Ein Tap pro Energy-Drink oder Bier, berechnet fiktiven Pegel und warnt sarkastisch vor Leistungsabfall. (Ersetzt das Whiteboard mit Bierstrichliste.)
- [ ] **Putz-Roulette** — Nach der LAN lost die App aus, wer den Müll rausbringt oder saugt.

---

## Technische Verbesserungen

- [ ] **Clan-Theme-Umschalter** — App-Akzentfarbe wechselt automatisch je nach führendem Clan (KKK-Blau vs. AE-Orange).
- [ ] **Admin-PIN-Sperre** — 4-stelliger Code im Client zum Schutz vor versehentlichen/trolligen Eingaben.
- [ ] **CI/CD** — GitHub Action → `npx firebase deploy` bei Push auf `main`.
- [ ] **JSON-Export/Import** — Backup einer ganzen Saison als JSON.

---

## Notizen / Offene Fragen

- **Mobile:** Wir hängen eh den ganzen Tag vorm PC — Mobile-Ausbau ist Low-Prio. Evtl. nur witzig als Ping-Funktion ("Kim, du bist dran / hol Bier").
- **Livetracking Matchstats:** Schwer ohne konstanten manuellen Input. Badges/Stats, die einzelne Match-Stats (Kills, Damage) brauchen, sind abhängig davon.
- **Spielicons:** Aktuelle Emoji-Icons sind suboptimal. Custom PNGs über Spielname (z.B. `public/games/rocket-league.png`) wären besser — evtl. automatisch über API ziehen.
