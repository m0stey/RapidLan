import { Link, useParams } from 'react-router-dom'
import { useTournaments } from '../hooks/useFirestore'
import { deriveStats, deriveAngstgegner, deriveRival, deriveElo, deriveRampage, deriveDuoSynergie } from '../engine/stats'
import { useScoring } from '../contexts/SettingsContext'
import { useGames } from '../contexts/GamesContext'
import { CLANS, getPlayer } from '../config'

function StatBox({ label, value, accent }) {
  return (
    <div className="bg-card border border-border rounded-xl p-5 text-center">
      <div className="text-muted-foreground text-xs uppercase tracking-widest mb-2">{label}</div>
      <div className={`font-display text-3xl font-bold ${accent ?? 'text-foreground'}`}>{value}</div>
    </div>
  )
}

function tournamentResult(t, id) {
  if (t.format === 'ffa') {
    if (t.ranking?.[0] === id) return 'win'
    if (t.ranking?.[1] === id) return 'final'
    return 'loss'
  }
  // Bracket / team formats — champion may be a team id
  const champId = t.champion
  const champPart = t.participants?.find(p => p.id === champId)
  const isChamp = champId === id || (champPart?.memberIds ?? []).includes(id)
  if (isChamp) return 'win'
  const fm = t.bracket?.rounds?.[t.bracket.rounds.length - 1]?.[0]
  if (fm) {
    const finalistTeamId = champId === fm.a ? fm.b
                         : champId === fm.b ? fm.a
                         : fm.winner ? (fm.a === fm.winner ? fm.b : fm.a)
                         : null
    if (finalistTeamId) {
      const finalistPart = t.participants?.find(p => p.id === finalistTeamId)
      const isFinal = finalistTeamId === id || (finalistPart?.memberIds ?? []).includes(id)
      if (isFinal) return 'final'
    }
  }
  return 'loss'
}

function FormDot({ result }) {
  if (result === 'win')   return <span title="Champion"      className="w-4 h-4 rounded-full bg-primary inline-block" />
  if (result === 'final') return <span title="Finalist"      className="w-4 h-4 rounded-full bg-muted-foreground  inline-block" />
  return                         <span title="Ausgeschieden" className="w-4 h-4 rounded-full bg-red-600   inline-block" />
}

export default function PlayerProfilePage() {
  const { id }    = useParams()
  const player    = getPlayer(id)
  const { tournaments, loading } = useTournaments()
  const { scoring } = useScoring()
  const { games } = useGames()
  const { players, h2h } = deriveStats(tournaments, scoring, games)

  if (loading) return <div className="text-muted-foreground text-sm">Lade…</div>

  if (!player) return (
    <div className="text-muted-foreground text-sm">
      Spieler nicht gefunden. <Link to="/players" className="text-kkk hover:underline">Zurück</Link>
    </div>
  )

  const clan  = CLANS[player.clan]
  const stats = players.find(p => p.id === id)

  const myTournaments = tournaments
    .filter(t => t.status === 'done' && t.participants.some(p =>
      p.id === id || (p.memberIds ?? []).includes(id)
    ))
    .slice(0, 20)

  const formLast5 = myTournaments.slice(0, 5).map(t => tournamentResult(t, id))

  const gameWins = games.map(g => ({
    ...g,
    wins: myTournaments.filter(t => {
      if (t.gameName !== g.name) return false
      return tournamentResult(t, id) === 'win'
    }).length,
    played: myTournaments.filter(t => t.gameName === g.name).length,
  })).filter(g => g.played > 0)

  const angstgegner = deriveAngstgegner(id, h2h, players)
  const rival       = deriveRival(id, h2h, players)
  const elos        = deriveElo(tournaments)
  const myElo       = elos[id] ?? 1000
  const rampage     = deriveRampage(id, tournaments)
  const duo         = deriveDuoSynergie(id, tournaments, players)

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Back */}
      <Link to="/players" className="text-sm text-muted-foreground hover:text-secondary transition-colors">← Alle Spieler</Link>

      {/* Header */}
      <div className="bg-card border rounded-xl p-8 flex items-center gap-8" style={{ borderColor: `${clan.color}40` }}>
        <div className="w-20 h-20 rounded-2xl flex items-center justify-center font-display text-4xl font-black text-foreground shrink-0"
          style={{ background: `${clan.color}25`, border: `2px solid ${clan.color}60` }}>
          {player.name[0]}
        </div>
        <div>
          <h1 className="font-display text-4xl font-black text-foreground tracking-widest">{player.name}</h1>
          <div className="font-display text-sm tracking-widest mt-1" style={{ color: clan.color }}>
            [{player.clan}] {clan.name}
          </div>
          {stats?.bestGame && (
            <div className="text-xs text-muted-foreground mt-2">
              Stärkstes Spiel: {games.find(g => g.name === stats.bestGame)?.icon} {stats.bestGame}
            </div>
          )}
          {formLast5.length > 0 && (
            <div className="flex items-center gap-1.5 mt-3">
              <span className="text-xs text-muted-foreground mr-1">Form</span>
              {formLast5.map((r, i) => <FormDot key={i} result={r} />)}
              {rampage >= 2 && (
                <span className="ml-2 px-2 py-0.5 rounded text-xs font-display bg-ae/20 text-ae border border-ae/30 tracking-widest">
                  🔥 RAMPAGE ×{rampage}
                </span>
              )}
            </div>
          )}
        </div>
        <div className="ml-auto flex flex-col items-center gap-3">
          {stats?.won > 0 && (
            <div className="text-center">
              <div className="text-4xl">👑</div>
              <div className="font-display text-primary font-bold mt-1">{stats.won}× Champion</div>
            </div>
          )}
          <div className="text-center">
            <div className="font-display text-2xl font-bold text-purple-400">{myElo}</div>
            <div className="text-xs text-muted-foreground tracking-widest">ELO</div>
          </div>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 lg:grid-cols-6 gap-3">
        <StatBox label="Punkte"   value={stats?.points ?? 0}    accent="text-primary" />
        <StatBox label="Siege"    value={stats?.won ?? 0}        accent="text-foreground" />
        <StatBox label="Finals"   value={stats?.finals ?? 0}     />
        <StatBox label="Win Rate" value={stats?.played > 0 ? `${stats.winRate}%` : '—'}
          accent={stats?.winRate >= 50 ? 'text-success' : stats?.played > 0 ? 'text-danger' : 'text-muted-foreground'} />
        <StatBox label="Match-W"  value={stats?.matchWins ?? 0}  />
        <StatBox label="Gespielt" value={stats?.played ?? 0}     accent="text-secondary" />
      </div>

      {/* Angstgegner + Ewiger Rivale */}
      {(angstgegner || rival) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {angstgegner && (() => {
            const oppClan = CLANS[angstgegner.clan]
            return (
              <div className="bg-card border border-border rounded-xl px-5 py-4">
                <div className="text-muted-foreground text-xs uppercase tracking-widest mb-3">Angstgegner</div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center font-display text-lg font-black text-foreground shrink-0"
                    style={{ background: `${oppClan.color}25`, border: `1.5px solid ${oppClan.color}60` }}>
                    {angstgegner.name[0]}
                  </div>
                  <div className="flex-1">
                    <div className="font-display font-bold text-foreground">{angstgegner.name}</div>
                    <div className="text-xs mt-0.5" style={{ color: oppClan.color }}>[{angstgegner.clan}]</div>
                  </div>
                  <div className="text-right">
                    <div className="font-display font-bold text-danger text-lg">
                      {angstgegner.playerWins}–{angstgegner.oppWins}
                    </div>
                    <div className="text-xs text-muted-foreground">{angstgegner.total} Duelle</div>
                  </div>
                </div>
              </div>
            )
          })()}
          {rival && (() => {
            const rivalClan = CLANS[rival.clan]
            return (
              <div className="bg-card border border-border rounded-xl px-5 py-4">
                <div className="text-muted-foreground text-xs uppercase tracking-widest mb-3">Ewiger Rivale</div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center font-display text-lg font-black text-foreground shrink-0"
                    style={{ background: `${rivalClan.color}25`, border: `1.5px solid ${rivalClan.color}60` }}>
                    {rival.name[0]}
                  </div>
                  <div className="flex-1">
                    <div className="font-display font-bold text-foreground">{rival.name}</div>
                    <div className="text-xs mt-0.5" style={{ color: rivalClan.color }}>[{rival.clan}]</div>
                  </div>
                  <div className="text-right">
                    <div className="font-display font-bold text-kkk text-lg">
                      {rival.playerWins}–{rival.oppWins}
                    </div>
                    <div className="text-xs text-muted-foreground">{rival.total} Duelle</div>
                  </div>
                </div>
              </div>
            )
          })()}
        </div>
      )}

      {/* Duo-Synergie */}
      {duo && (() => {
        const duoClan = CLANS[duo.clan]
        return (
          <div className="bg-card border border-border rounded-xl px-5 py-4">
            <div className="text-muted-foreground text-xs uppercase tracking-widest mb-3">Duo-Synergie</div>
            <div className="flex items-center gap-3">
              <div className="text-2xl">🤝</div>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center font-display text-lg font-black text-foreground shrink-0"
                style={{ background: `${duoClan.color}25`, border: `1.5px solid ${duoClan.color}60` }}>
                {duo.name[0]}
              </div>
              <div className="flex-1">
                <div className="font-display font-bold text-foreground">{duo.name}</div>
                <div className="text-xs mt-0.5" style={{ color: duoClan.color }}>[{duo.clan}] — bester FFA-Partner</div>
              </div>
              <div className="text-right">
                <div className="font-display font-bold text-success text-lg">{duo.count}×</div>
                <div className="text-xs text-muted-foreground">gemeinsam Top 3</div>
              </div>
            </div>
          </div>
        )
      })()}

      {/* Per-game breakdown */}
      {gameWins.length > 0 && (
        <section>
          <h2 className="font-display text-xs tracking-widest uppercase text-muted-foreground mb-4">Spiel-Bilanz</h2>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
            {gameWins.map(g => (
              <div key={g.name} className="bg-card border border-border rounded-xl px-5 py-4 flex items-center gap-4">
                <span className="text-2xl">{g.icon}</span>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-foreground text-sm truncate">{g.name}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{g.played} Turnier{g.played !== 1 ? 'e' : ''}</div>
                </div>
                {g.wins > 0 ? (
                  <div className="text-right">
                    <div className="font-display font-bold text-primary">{g.wins}×</div>
                    <div className="text-xs text-muted-foreground">Sieg{g.wins !== 1 ? 'e' : ''}</div>
                  </div>
                ) : (
                  <div className="text-muted-foreground text-sm font-display">0×</div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Tournament history */}
      {myTournaments.length > 0 && (
        <section>
          <h2 className="font-display text-xs tracking-widest uppercase text-muted-foreground mb-4">Turnierverlauf</h2>
          <div className="space-y-2">
            {myTournaments.map(t => {
              const g      = games.find(x => x.name === t.gameName) ?? null
              const result = tournamentResult(t, id)

              return (
                <Link key={t.id} to={`/tournament/${t.id}`}
                  className="flex items-center gap-4 bg-surface border border-border rounded-lg px-5 py-3 hover:border-border-strong transition-colors">
                  <FormDot result={result} />
                  <span className="text-xl">{g?.icon ?? '🎮'}</span>
                  <div className="flex-1">
                    <span className="font-semibold text-foreground">{t.gameName}</span>
                    <span className="text-xs text-muted-foreground ml-3">{t.format === 'ffa' ? 'FFA' : 'Bracket'}</span>
                  </div>
                  {result === 'win'   && <span className="text-primary font-display text-xs tracking-widest">👑 CHAMPION</span>}
                  {result === 'final' && <span className="text-secondary  font-display text-xs tracking-widest">FINALTEILNAHME</span>}
                  {result === 'loss'  && <span className="text-muted-foreground  text-xs font-display">Teilgenommen</span>}
                </Link>
              )
            })}
          </div>
        </section>
      )}

      {myTournaments.length === 0 && stats?.played === 0 && (
        <div className="text-muted-foreground text-sm">Noch keine abgeschlossenen Turniere.</div>
      )}
    </div>
  )
}
