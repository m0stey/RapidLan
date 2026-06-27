import { Link } from 'react-router-dom'
import ClanWarBar from '../components/ClanWarBar'
import { useTournaments } from '../hooks/useFirestore'
import { deriveStats, deriveClanScore, deriveElo, deriveSleepDeficit } from '../engine/stats'
import { useScoring } from '../contexts/SettingsContext'
import { useGames } from '../contexts/GamesContext'
import { CLANS, PLAYERS, FORMATS } from '../config'

function fmtShort(format) {
  if (format === 'ffa') return 'FFA'
  return FORMATS.find(f => f.id === format)?.id?.toUpperCase() ?? 'Bracket'
}

function buildGameStats(tournaments, games) {
  const stats = {}
  for (const t of tournaments.filter(t => t.status === 'done')) {
    const champId = t.format === 'ffa'
      ? t.ranking?.[0]
      : t.bracket?.rounds?.[t.bracket.rounds.length - 1]?.[0]?.winner
    if (!champId) continue
    const champPlayer = PLAYERS.find(p => p.id === champId)
    if (!champPlayer) continue
    const g = games.find(x => x.name === t.gameName) ?? null
    if (!stats[t.gameName]) stats[t.gameName] = { icon: g?.icon ?? '🎮', KKK: 0, AE: 0 }
    stats[t.gameName][champPlayer.clan] = (stats[t.gameName][champPlayer.clan] ?? 0) + 1
  }
  return stats
}

export default function Home() {
  const { tournaments, loading } = useTournaments()
  const { scoring } = useScoring()
  const { games } = useGames()
  const { players, kings } = deriveStats(tournaments, scoring, games)
  const clanScore  = deriveClanScore(players)
  const gameStats  = buildGameStats(tournaments, games)

  const active = tournaments.filter(t => t.status === 'active')
  const recent = tournaments.filter(t => t.status === 'done').slice(0, 5)
  const topPlayers = [...players].filter(p => p.played > 0).sort((a, b) => b.points - a.points).slice(0, 5)
  const kingEntries = Object.entries(kings)

  const elos = deriveElo(tournaments)
  const eloRanking = [...players]
    .filter(p => p.played > 0)
    .map(p => ({ ...p, elo: elos[p.id] ?? 1000 }))
    .sort((a, b) => b.elo - a.elo)
    .slice(0, 5)

  const sleepDeficit = deriveSleepDeficit(tournaments, players)

  const doneTournaments = tournaments.filter(t => t.status === 'done')
  const totalSalt = doneTournaments.reduce((sum, t) => sum + (t.saltyVotes ?? 0), 0)
  const saltiestT = doneTournaments.length > 0
    ? [...doneTournaments].sort((a, b) => (b.saltyVotes ?? 0) - (a.saltyVotes ?? 0))[0]
    : null

  return (
    <div className="space-y-10">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-primary mb-1">Season 26 · Velen</p>
        <h1 className="font-display text-5xl uppercase leading-none text-foreground">Dashboard</h1>
      </div>

      <ClanWarBar kkkScore={clanScore.KKK} aeScore={clanScore.AE} gameStats={gameStats} />

      {active.length > 0 && (
        <section>
          <h2 className="font-display text-xs tracking-widest text-muted-foreground uppercase mb-3">Aktive Turniere</h2>
          <div className="space-y-2">
            {active.map(t => {
              const game = games.find(g => g.name === t.gameName) ?? null
              return (
                <Link key={t.id} to={`/tournament/${t.id}`}
                  className="flex items-center justify-between bg-card border border-border rounded-lg px-5 py-4 hover:border-border-strong transition-colors group">
                  <div className="flex items-center gap-4">
                    <span className="text-2xl">{game?.icon ?? '🎮'}</span>
                    <div>
                      <div className="font-semibold text-foreground">{t.gameName}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">{t.participants.length} Spieler · {fmtShort(t.format)}</div>
                    </div>
                  </div>
                  <div className="text-xs font-display text-success tracking-widest group-hover:text-success transition-colors">LIVE →</div>
                </Link>
              )
            })}
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Top Players */}
        <section>
          <h2 className="font-display text-xs tracking-widest text-muted-foreground uppercase mb-3">Saison-Rangliste</h2>
          {loading ? (
            <div className="text-muted-foreground text-sm">Lade…</div>
          ) : topPlayers.length === 0 ? (
            <div className="text-muted-foreground text-sm">Noch keine Punkte — spielt ein Turnier.</div>
          ) : (
            <div className="space-y-1">
              {topPlayers.map((p, i) => {
                const clan = CLANS[p.clan]
                return (
                  <div key={p.id} className="flex items-center gap-3 bg-surface border border-border rounded-lg px-4 py-3">
                    <span className={`font-display font-bold w-5 text-right text-sm ${i === 0 ? 'text-primary' : 'text-muted-foreground'}`}>{i + 1}</span>
                    {i === 0 && <span className="text-base">👑</span>}
                    {i > 0 && <span className="w-5" />}
                    <span className="flex-1 font-semibold text-foreground">{p.name}</span>
                    <span className="text-xs font-display" style={{ color: clan?.color }}>[{p.clan}]</span>
                    <span className="font-display font-bold text-primary text-sm">{p.points}</span>
                  </div>
                )
              })}
            </div>
          )}
        </section>

        {/* Game Kings */}
        <section>
          <h2 className="font-display text-xs tracking-widest text-muted-foreground uppercase mb-3">Könige der Disziplinen</h2>
          {kingEntries.length === 0 ? (
            <div className="text-muted-foreground text-sm">Noch keine Champions gekrönt.</div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              {kingEntries.map(([game, k]) => {
                const g    = games.find(x => x.name === game) ?? null
                const clan = CLANS[k.clan]
                return (
                  <div key={game} className="bg-surface border border-border rounded-lg p-3">
                    <div className="text-xs text-muted-foreground mb-1">{g?.icon} {game}</div>
                    <div className="font-semibold text-foreground text-sm">{k.name}</div>
                    <div className="text-xs mt-0.5" style={{ color: clan?.color }}>[{k.clan}] · {k.wins}× Titel</div>
                  </div>
                )
              })}
            </div>
          )}
        </section>
      </div>

      {/* Elo + Salz row */}
      {(eloRanking.length > 0 || totalSalt > 0) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {eloRanking.length > 0 && (
            <section>
              <h2 className="font-display text-xs tracking-widest text-muted-foreground uppercase mb-3">Elo-Rating ⚡</h2>
              <div className="space-y-1">
                {eloRanking.map((p, i) => {
                  const clan = CLANS[p.clan]
                  return (
                    <Link key={p.id} to={`/players/${p.id}`}
                      className="flex items-center gap-3 bg-surface border border-border rounded-lg px-4 py-3 hover:border-border-strong transition-colors">
                      <span className={`font-display font-bold w-5 text-right text-sm ${i === 0 ? 'text-purple-400' : 'text-muted-foreground'}`}>{i + 1}</span>
                      {i === 0 && <span className="text-base">⚡</span>}
                      {i > 0 && <span className="w-5" />}
                      <span className="flex-1 font-semibold text-foreground">{p.name}</span>
                      <span className="text-xs font-display" style={{ color: clan?.color }}>[{p.clan}]</span>
                      <span className="font-display font-bold text-purple-400 text-sm">{p.elo}</span>
                    </Link>
                  )
                })}
              </div>
            </section>
          )}

          {totalSalt > 0 && (
            <section>
              <h2 className="font-display text-xs tracking-widest text-muted-foreground uppercase mb-3">🌶️ Träne von Velen</h2>
              <div className="bg-surface border border-border rounded-lg px-5 py-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-secondary text-sm">Gesamt-Salzigkeit</span>
                  <span className="font-display text-danger font-bold">{totalSalt} 🌶️</span>
                </div>
                {saltiestT && (saltiestT.saltyVotes ?? 0) > 0 && (
                  <div className="flex items-center justify-between border-t border-border pt-3">
                    <div>
                      <div className="text-xs text-muted-foreground uppercase tracking-widest mb-1">Salzigstes Turnier</div>
                      <Link to={`/tournament/${saltiestT.id}`}
                        className="font-semibold text-foreground hover:text-secondary transition-colors">
                        {saltiestT.gameName}
                      </Link>
                    </div>
                    <span className="font-display text-danger">{'🌶️'.repeat(Math.min(saltiestT.saltyVotes, 5))}</span>
                  </div>
                )}
              </div>
            </section>
          )}
        </div>
      )}

      {recent.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-xs tracking-widest text-muted-foreground uppercase">Letzte Ergebnisse</h2>
            <Link to="/history" className="text-xs text-muted-foreground hover:text-secondary transition-colors">Alle →</Link>
          </div>
          <div className="space-y-2">
            {recent.map(t => {
              const game = games.find(g => g.name === t.gameName) ?? null
              return (
                <Link key={t.id} to={`/tournament/${t.id}`}
                  className="flex items-center justify-between bg-surface border border-border rounded-lg px-5 py-3 hover:border-border-strong transition-colors">
                  <div className="flex items-center gap-3">
                    <span>{game?.icon ?? '🎮'}</span>
                    <span className="text-secondary">{t.gameName}</span>
                    <span className="text-xs text-muted-foreground">{fmtShort(t.format)}</span>
                  </div>
                  {t.champion && <span className="text-primary text-sm">👑 {t.champion}</span>}
                </Link>
              )
            })}
          </div>
        </section>
      )}

      <section>
        <h2 className="font-display text-xs tracking-widest text-muted-foreground uppercase mb-3">😴 Schlaf-Defizit-Ranking</h2>
        <div className="bg-card border border-border rounded-xl p-6">
          {sleepDeficit.length === 0 ? (
            <div className="text-muted-foreground text-sm">Noch keine Timestamps vorhanden — schließt ein Turnier ab, um das Ranking zu starten.</div>
          ) : (
            <div className="space-y-1">
              {sleepDeficit.map((p, i) => {
                const clan = CLANS[p.clan]
                return (
                  <div key={p.id} className="flex items-center gap-3 bg-surface border border-border rounded-lg px-4 py-3">
                    <span className="text-base">😴</span>
                    <span className={`font-display font-bold w-5 text-right text-sm ${i === 0 ? 'text-blue-300' : 'text-muted-foreground'}`}>{i + 1}</span>
                    <span className="flex-1 font-semibold text-foreground">{p.name}</span>
                    <span className="text-xs text-muted-foreground truncate max-w-[120px]">{p.latestGame}</span>
                    <span className="text-xs font-display" style={{ color: clan?.color }}>[{p.clan}]</span>
                    <span className="font-display font-bold text-blue-300 text-sm">{p.latestTime}</span>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
