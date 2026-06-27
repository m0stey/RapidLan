import { Link, useParams } from 'react-router-dom'
import { useTournaments } from '../hooks/useFirestore'
import { deriveStats } from '../engine/stats'
import { useScoring } from '../contexts/SettingsContext'
import { CLANS, GAMES, getGame, getPlayer } from '../config'

function StatBox({ label, value, accent }) {
  return (
    <div className="bg-card border border-border rounded-xl p-5 text-center">
      <div className="text-zinc-600 text-xs uppercase tracking-widest mb-2">{label}</div>
      <div className={`font-gaming text-3xl font-bold ${accent ?? 'text-white'}`}>{value}</div>
    </div>
  )
}

export default function PlayerProfilePage() {
  const { id }    = useParams()
  const player    = getPlayer(id)
  const { tournaments, loading } = useTournaments()
  const { scoring } = useScoring()
  const { players }  = deriveStats(tournaments, scoring)

  if (loading) return <div className="text-zinc-600 text-sm">Lade…</div>

  if (!player) return (
    <div className="text-zinc-600 text-sm">
      Spieler nicht gefunden. <Link to="/players" className="text-sky-400 hover:underline">Zurück</Link>
    </div>
  )

  const clan  = CLANS[player.clan]
  const stats = players.find(p => p.id === id)

  const myTournaments = tournaments
    .filter(t => t.status === 'done' && t.participants.some(p => p.id === id))
    .slice(0, 20)

  const gameWins = GAMES.map(g => ({
    ...g,
    wins: myTournaments.filter(t =>
      t.gameName === g.name && (
        t.format === 'ffa' ? t.ranking?.[0] === id : t.champion === id
      )
    ).length,
    played: myTournaments.filter(t => t.gameName === g.name).length,
  })).filter(g => g.played > 0)

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Back */}
      <Link to="/players" className="text-sm text-zinc-600 hover:text-zinc-300 transition-colors">← Alle Spieler</Link>

      {/* Header */}
      <div className="bg-card border rounded-xl p-8 flex items-center gap-8" style={{ borderColor: `${clan.color}40` }}>
        <div className="w-20 h-20 rounded-2xl flex items-center justify-center font-gaming text-4xl font-black text-white shrink-0"
          style={{ background: `${clan.color}25`, border: `2px solid ${clan.color}60` }}>
          {player.name[0]}
        </div>
        <div>
          <h1 className="font-gaming text-4xl font-black text-white tracking-widest">{player.name}</h1>
          <div className="font-gaming text-sm tracking-widest mt-1" style={{ color: clan.color }}>
            [{player.clan}] {clan.name}
          </div>
          {stats?.bestGame && (
            <div className="text-xs text-zinc-500 mt-2">
              Stärkstes Spiel: {getGame(stats.bestGame)?.icon} {stats.bestGame}
            </div>
          )}
        </div>
        {stats?.won > 0 && (
          <div className="ml-auto text-center">
            <div className="text-4xl">👑</div>
            <div className="font-gaming text-yellow-400 font-bold mt-1">{stats.won}× Champion</div>
          </div>
        )}
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 lg:grid-cols-6 gap-3">
        <StatBox label="Punkte"   value={stats?.points ?? 0}    accent="text-yellow-400" />
        <StatBox label="Siege"    value={stats?.won ?? 0}        accent="text-white" />
        <StatBox label="Finals"   value={stats?.finals ?? 0}     />
        <StatBox label="Win Rate" value={stats?.played > 0 ? `${stats.winRate}%` : '—'}
          accent={stats?.winRate >= 50 ? 'text-green-400' : stats?.played > 0 ? 'text-red-400' : 'text-zinc-500'} />
        <StatBox label="Match-W"  value={stats?.matchWins ?? 0}  />
        <StatBox label="Gespielt" value={stats?.played ?? 0}     accent="text-zinc-400" />
      </div>

      {/* Per-game breakdown */}
      {gameWins.length > 0 && (
        <section>
          <h2 className="font-gaming text-xs tracking-widest uppercase text-zinc-500 mb-4">Spiel-Bilanz</h2>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
            {gameWins.map(g => (
              <div key={g.name} className="bg-card border border-border rounded-xl px-5 py-4 flex items-center gap-4">
                <span className="text-2xl">{g.icon}</span>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-white text-sm truncate">{g.name}</div>
                  <div className="text-xs text-zinc-500 mt-0.5">{g.played} Turnier{g.played !== 1 ? 'e' : ''}</div>
                </div>
                {g.wins > 0 ? (
                  <div className="text-right">
                    <div className="font-gaming font-bold text-yellow-400">{g.wins}×</div>
                    <div className="text-xs text-zinc-600">Sieg{g.wins !== 1 ? 'e' : ''}</div>
                  </div>
                ) : (
                  <div className="text-zinc-700 text-sm font-gaming">0×</div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Tournament history */}
      {myTournaments.length > 0 && (
        <section>
          <h2 className="font-gaming text-xs tracking-widest uppercase text-zinc-500 mb-4">Turnierverlauf</h2>
          <div className="space-y-2">
            {myTournaments.map(t => {
              const g       = getGame(t.gameName)
              const isChamp = t.format === 'ffa' ? t.ranking?.[0] === id : t.champion === id
              const isFinal = !isChamp && (
                t.format === 'ffa'
                  ? t.ranking?.[1] === id
                  : (() => {
                    const fm = t.bracket?.rounds?.[t.bracket.rounds.length - 1]?.[0]
                    return fm && (fm.a === id || fm.b === id) && fm.winner !== id
                  })()
              )

              return (
                <Link key={t.id} to={`/tournament/${t.id}`}
                  className="flex items-center gap-4 bg-surface border border-border rounded-lg px-5 py-3 hover:border-zinc-600 transition-colors">
                  <span className="text-xl">{g?.icon ?? '🎮'}</span>
                  <div className="flex-1">
                    <span className="font-semibold text-white">{t.gameName}</span>
                    <span className="text-xs text-zinc-600 ml-3">{t.format === 'ffa' ? 'FFA' : 'Bracket'}</span>
                  </div>
                  {isChamp  && <span className="text-yellow-400 font-gaming text-xs tracking-widest">👑 CHAMPION</span>}
                  {isFinal  && <span className="text-zinc-400 font-gaming text-xs tracking-widest">FINALTEILNAHME</span>}
                  {!isChamp && !isFinal && <span className="text-zinc-700 text-xs font-gaming">Teilgenommen</span>}
                </Link>
              )
            })}
          </div>
        </section>
      )}

      {myTournaments.length === 0 && stats?.played === 0 && (
        <div className="text-zinc-600 text-sm">Noch keine abgeschlossenen Turniere.</div>
      )}
    </div>
  )
}
