import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTournaments } from '../hooks/useFirestore'
import { deriveStats, deriveClanScore } from '../engine/stats'
import { useScoring } from '../contexts/SettingsContext'
import { useGames } from '../contexts/GamesContext'
import PlayerCard from '../components/PlayerCard'
import { PLAYERS, CLANS } from '../config'

const SORT_OPTS = [
  { key: 'points',    label: 'Punkte'   },
  { key: 'won',       label: 'Siege'    },
  { key: 'finals',    label: 'Finals'   },
  { key: 'winRate',   label: 'Win %'    },
  { key: 'matchWins', label: 'Match-W'  },
  { key: 'played',    label: 'Gespielt' },
]

function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function TeamDrawPanel({ players }) {
  const [teams, setTeams] = useState(null)

  function draw() {
    const shuffled = shuffle(players)
    const half     = Math.ceil(shuffled.length / 2)
    setTeams([shuffled.slice(0, half), shuffled.slice(half)])
  }

  return (
    <div className="bg-card border border-border rounded-xl p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-gaming text-xs tracking-widest uppercase text-zinc-500">Zufällige Teams</h2>
        <button onClick={draw}
          className="px-4 py-2 border border-sky-400/40 text-sky-400 font-gaming text-xs tracking-widest rounded-lg hover:bg-sky-400/10 transition-colors">
          {teams ? '↺ NEU WÜRFELN' : '🎲 WÜRFELN'}
        </button>
      </div>

      {teams && (
        <div className="grid grid-cols-2 gap-4">
          {teams.map((team, ti) => {
            const color = ti === 0 ? '#38bdf8' : '#fb923c'
            return (
              <div key={ti} className="rounded-xl border p-4" style={{ borderColor: `${color}30`, background: `${color}06` }}>
                <div className="font-gaming text-xs tracking-widest mb-3" style={{ color }}>TEAM {ti + 1}</div>
                <div className="space-y-1.5">
                  {team.map(p => {
                    const clan = CLANS[p.clan]
                    return (
                      <div key={p.id} className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-sm shrink-0" style={{ background: clan.color }} />
                        <span className="text-sm font-semibold text-white">{p.name}</span>
                        <span className="text-xs font-gaming ml-auto" style={{ color: clan.color }}>[{p.clan}]</span>
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default function PlayersPage() {
  const { tournaments, loading } = useTournaments()
  const { scoring } = useScoring()
  const { games } = useGames()
  const { players } = deriveStats(tournaments, scoring, games)
  const clanScore = deriveClanScore(players)

  const [sortKey, setSortKey]   = useState('points')
  const [view, setView]         = useState('cards')
  const [showTeams, setShowTeams] = useState(false)

  function sorted(arr) {
    return [...arr].sort((a, b) => b[sortKey] - a[sortKey] || b.points - a.points)
  }

  const kkk = sorted(players.filter(p => p.clan === 'KKK'))
  const ae  = sorted(players.filter(p => p.clan === 'AE'))

  if (loading) return <div className="text-zinc-600 text-sm">Verbinde mit Firebase…</div>

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <h1 className="font-gaming text-2xl font-black text-white tracking-widest">SPIELER</h1>
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => setShowTeams(v => !v)}
            className={`px-3 py-1.5 rounded-lg border text-xs font-gaming tracking-wider transition-colors
              ${showTeams
                ? 'border-sky-400/60 bg-sky-400/10 text-sky-400'
                : 'border-border text-zinc-500 hover:text-zinc-300 hover:border-zinc-600'}`}>
            🎲 Teams
          </button>
          <div className="flex gap-1 bg-surface border border-border rounded-lg p-1">
            {SORT_OPTS.map(o => (
              <button key={o.key} onClick={() => setSortKey(o.key)}
                className={`px-3 py-1.5 rounded text-xs font-gaming tracking-wider transition-colors
                  ${sortKey === o.key ? 'bg-zinc-700 text-white' : 'text-zinc-500 hover:text-zinc-300'}`}>
                {o.label}
              </button>
            ))}
          </div>
          <div className="flex gap-1 bg-surface border border-border rounded-lg p-1">
            {['cards', 'table'].map(v => (
              <button key={v} onClick={() => setView(v)}
                className={`px-3 py-1.5 rounded text-xs font-gaming tracking-wider transition-colors
                  ${view === v ? 'bg-zinc-700 text-white' : 'text-zinc-500 hover:text-zinc-300'}`}>
                {v === 'cards' ? '▤ Karten' : '≡ Tabelle'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {showTeams && <TeamDrawPanel players={PLAYERS} />}

      {/* Clan comparison */}
      <div className="grid grid-cols-2 gap-4">
        {['KKK', 'AE'].map(tag => {
          const clan = CLANS[tag]
          const cps  = players.filter(p => p.clan === tag)
          const wins = cps.reduce((s, p) => s + p.won, 0)
          return (
            <div key={tag} className="bg-card rounded-xl p-5 border" style={{ borderColor: `${clan.color}30` }}>
              <div className="flex items-center gap-2 mb-3">
                <span className="w-3 h-3 rounded" style={{ background: clan.color }} />
                <span className="font-gaming font-bold text-sm tracking-wider" style={{ color: clan.color }}>{clan.tag}</span>
                <span className="text-zinc-500 text-xs">{clan.name}</span>
              </div>
              <div className="font-gaming text-3xl font-black" style={{ color: clan.color }}>{clanScore[tag]}</div>
              <div className="text-xs text-zinc-500 mt-1">Saisonpunkte · {wins} Turniersiege</div>
            </div>
          )
        })}
      </div>

      {view === 'cards' ? (
        <>
          {[{ tag: 'KKK', list: kkk }, { tag: 'AE', list: ae }].map(({ tag, list }) => (
            <section key={tag}>
              <h2 className="font-gaming text-xs tracking-widest uppercase mb-5 flex items-center gap-3"
                style={{ color: CLANS[tag].color }}>
                <span className="w-1 h-4 rounded-full" style={{ background: CLANS[tag].color }} />
                {CLANS[tag].name} [{tag}]
              </h2>
              <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {list.map(s => (
                  <Link key={s.id} to={`/players/${s.id}`} className="block hover:scale-[1.01] transition-transform">
                    <PlayerCard stats={s} />
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </>
      ) : (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-surface">
                <th className="text-left px-5 py-3 text-xs font-gaming text-zinc-500 uppercase tracking-wider">Spieler</th>
                {SORT_OPTS.map(o => (
                  <th key={o.key} onClick={() => setSortKey(o.key)}
                    className={`text-right px-4 py-3 text-xs font-gaming uppercase tracking-wider cursor-pointer transition-colors
                      ${sortKey === o.key ? 'text-yellow-400' : 'text-zinc-500 hover:text-zinc-300'}`}>
                    {o.label}{sortKey === o.key ? ' ▾' : ''}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sorted(players).filter(p => p.played > 0).map((p, i) => {
                const clan = CLANS[p.clan]
                return (
                  <tr key={p.id} className="border-t border-border/50 hover:bg-surface/50 transition-colors">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <span className="text-zinc-600 font-gaming w-4 text-right">{i + 1}</span>
                        <span className="w-2 h-2 rounded-sm" style={{ background: clan?.color }} />
                        <Link to={`/players/${p.id}`}
                          className="font-semibold text-white hover:text-sky-400 transition-colors">
                          {p.name}
                        </Link>
                        <span className="text-xs font-gaming" style={{ color: clan?.color }}>[{p.clan}]</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right font-gaming text-yellow-400 font-bold">{p.points}</td>
                    <td className="px-4 py-3 text-right text-zinc-300">{p.won}</td>
                    <td className="px-4 py-3 text-right text-zinc-300">{p.finals}</td>
                    <td className={`px-4 py-3 text-right ${p.winRate >= 50 ? 'text-green-400' : 'text-red-400'}`}>{p.winRate}%</td>
                    <td className="px-4 py-3 text-right text-zinc-400">{p.matchWins}</td>
                    <td className="px-4 py-3 text-right text-zinc-500">{p.played}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      <div className="text-xs text-zinc-700 leading-relaxed">
        Punkte je Turnier — Champion 10 · Finale 6 · Halbfinale 3 · Teilnahme 1. FFA: 10/6/4/2, danach 1.
      </div>
    </div>
  )
}
