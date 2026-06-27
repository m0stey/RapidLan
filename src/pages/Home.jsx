import { Link } from 'react-router-dom'
import ClanWarBar from '../components/ClanWarBar'
import { useTournaments } from '../hooks/useFirestore'
import { deriveStats, deriveClanScore } from '../engine/stats'
import { useScoring } from '../contexts/SettingsContext'
import { getGame, CLANS, PLAYERS } from '../config'

function buildGameStats(tournaments) {
  const stats = {}
  for (const t of tournaments.filter(t => t.status === 'done')) {
    const champId = t.format === 'ffa'
      ? t.ranking?.[0]
      : t.bracket?.rounds?.[t.bracket.rounds.length - 1]?.[0]?.winner
    if (!champId) continue
    const champPlayer = PLAYERS.find(p => p.id === champId)
    if (!champPlayer) continue
    const g = getGame(t.gameName)
    if (!stats[t.gameName]) stats[t.gameName] = { icon: g?.icon ?? '🎮', KKK: 0, AE: 0 }
    stats[t.gameName][champPlayer.clan] = (stats[t.gameName][champPlayer.clan] ?? 0) + 1
  }
  return stats
}

export default function Home() {
  const { tournaments, loading } = useTournaments()
  const { scoring } = useScoring()
  const { players, kings } = deriveStats(tournaments, scoring)
  const clanScore  = deriveClanScore(players)
  const gameStats  = buildGameStats(tournaments)

  const active = tournaments.filter(t => t.status === 'active')
  const recent = tournaments.filter(t => t.status === 'done').slice(0, 5)
  const topPlayers = [...players].filter(p => p.played > 0).sort((a, b) => b.points - a.points).slice(0, 5)
  const kingEntries = Object.entries(kings)

  return (
    <div className="space-y-10">
      <div>
        <h1 className="font-gaming text-5xl font-black tracking-widest text-white leading-none">
          RAPID<span className="text-sky-400">LAN</span>
        </h1>
        <p className="text-zinc-600 mt-2 tracking-wider text-sm">Velen · Season 2026</p>
      </div>

      <ClanWarBar kkkScore={clanScore.KKK} aeScore={clanScore.AE} gameStats={gameStats} />

      {active.length > 0 && (
        <section>
          <h2 className="font-gaming text-xs tracking-widest text-zinc-500 uppercase mb-3">Aktive Turniere</h2>
          <div className="space-y-2">
            {active.map(t => {
              const game = getGame(t.gameName)
              return (
                <Link key={t.id} to={`/tournament/${t.id}`}
                  className="flex items-center justify-between bg-card border border-border rounded-lg px-5 py-4 hover:border-zinc-500 transition-colors group">
                  <div className="flex items-center gap-4">
                    <span className="text-2xl">{game?.icon ?? '🎮'}</span>
                    <div>
                      <div className="font-semibold text-white">{t.gameName}</div>
                      <div className="text-xs text-zinc-500 mt-0.5">{t.participants.length} Spieler · {t.format === 'ffa' ? 'FFA' : 'Bracket'}</div>
                    </div>
                  </div>
                  <div className="text-xs font-gaming text-green-400 tracking-widest group-hover:text-green-300 transition-colors">LIVE →</div>
                </Link>
              )
            })}
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Top Players */}
        <section>
          <h2 className="font-gaming text-xs tracking-widest text-zinc-500 uppercase mb-3">Saison-Rangliste</h2>
          {loading ? (
            <div className="text-zinc-600 text-sm">Lade…</div>
          ) : topPlayers.length === 0 ? (
            <div className="text-zinc-600 text-sm">Noch keine Punkte — spielt ein Turnier.</div>
          ) : (
            <div className="space-y-1">
              {topPlayers.map((p, i) => {
                const clan = CLANS[p.clan]
                return (
                  <div key={p.id} className="flex items-center gap-3 bg-surface border border-border rounded-lg px-4 py-3">
                    <span className={`font-gaming font-bold w-5 text-right text-sm ${i === 0 ? 'text-yellow-400' : 'text-zinc-600'}`}>{i + 1}</span>
                    {i === 0 && <span className="text-base">👑</span>}
                    {i > 0 && <span className="w-5" />}
                    <span className="flex-1 font-semibold text-white">{p.name}</span>
                    <span className="text-xs font-gaming" style={{ color: clan?.color }}>[{p.clan}]</span>
                    <span className="font-gaming font-bold text-yellow-400 text-sm">{p.points}</span>
                  </div>
                )
              })}
            </div>
          )}
        </section>

        {/* Game Kings */}
        <section>
          <h2 className="font-gaming text-xs tracking-widest text-zinc-500 uppercase mb-3">Könige der Disziplinen</h2>
          {kingEntries.length === 0 ? (
            <div className="text-zinc-600 text-sm">Noch keine Champions gekrönt.</div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              {kingEntries.map(([game, k]) => {
                const g    = getGame(game)
                const clan = CLANS[k.clan]
                return (
                  <div key={game} className="bg-surface border border-border rounded-lg p-3">
                    <div className="text-xs text-zinc-500 mb-1">{g?.icon} {game}</div>
                    <div className="font-semibold text-white text-sm">{k.name}</div>
                    <div className="text-xs mt-0.5" style={{ color: clan?.color }}>[{k.clan}] · {k.wins}× Titel</div>
                  </div>
                )
              })}
            </div>
          )}
        </section>
      </div>

      {recent.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-gaming text-xs tracking-widest text-zinc-500 uppercase">Letzte Ergebnisse</h2>
            <Link to="/history" className="text-xs text-zinc-600 hover:text-zinc-300 transition-colors">Alle →</Link>
          </div>
          <div className="space-y-2">
            {recent.map(t => {
              const game = getGame(t.gameName)
              return (
                <Link key={t.id} to={`/tournament/${t.id}`}
                  className="flex items-center justify-between bg-surface border border-border rounded-lg px-5 py-3 hover:border-zinc-600 transition-colors">
                  <div className="flex items-center gap-3">
                    <span>{game?.icon ?? '🎮'}</span>
                    <span className="text-zinc-300">{t.gameName}</span>
                    <span className="text-xs text-zinc-600">{t.format === 'ffa' ? 'FFA' : 'Bracket'}</span>
                  </div>
                  {t.champion && <span className="text-yellow-400 text-sm">👑 {t.champion}</span>}
                </Link>
              )
            })}
          </div>
        </section>
      )}
    </div>
  )
}
