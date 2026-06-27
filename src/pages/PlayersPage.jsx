import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Dices, RotateCw, LayoutGrid, List, Users } from 'lucide-react'
import { useTournaments } from '../hooks/useFirestore'
import { deriveStats, deriveClanScore } from '../engine/stats'
import { useScoring } from '../contexts/SettingsContext'
import { useGames } from '../contexts/GamesContext'
import PlayerCard from '../components/PlayerCard'
import { Panel } from '../components/Panel'
import { useCountUp } from '../lib/useCountUp'
import { PLAYERS, CLANS } from '../config'

const SORT_OPTS = [
  { key: 'points',    label: 'Punkte'   },
  { key: 'won',       label: 'Siege'    },
  { key: 'finals',    label: 'Finals'   },
  { key: 'winRate',   label: 'Win %'    },
  { key: 'matchWins', label: 'Match-W'  },
  { key: 'played',    label: 'Gespielt' },
]

const TEAM_COLORS = ['#60a5fa', '#f97316']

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
    <Panel className="p-6">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-base uppercase tracking-wide text-foreground">Zufällige Teams</h2>
        <button
          onClick={draw}
          className="inline-flex items-center gap-2 rounded-sm border border-primary/40 px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-widest text-primary transition-colors hover:bg-primary/10"
        >
          {teams ? <RotateCw className="size-3.5" /> : <Dices className="size-3.5" />}
          {teams ? 'Neu würfeln' : 'Würfeln'}
        </button>
      </div>

      {teams && (
        <div className="mt-4 grid grid-cols-2 gap-4">
          {teams.map((team, ti) => {
            const color = TEAM_COLORS[ti]
            return (
              <div key={ti} className="rounded-sm border border-border p-4" style={{ background: `${color}0d` }}>
                <div className="mb-3 flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-widest" style={{ color }}>
                  <span className="size-2 rounded-[1px]" style={{ background: color }} />
                  Team {ti + 1}
                </div>
                <div className="space-y-1.5">
                  {team.map(p => {
                    const clan = CLANS[p.clan]
                    return (
                      <div key={p.id} className="flex items-center gap-2">
                        <span className="size-2 shrink-0 rounded-[1px]" style={{ background: clan.color }} />
                        <span className="text-sm font-semibold text-foreground">{p.name}</span>
                        <span className="ml-auto font-mono text-[10px] font-bold tracking-widest" style={{ color: clan.color }}>[{p.clan}]</span>
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </Panel>
  )
}

function ClanComparison({ tag, score, wins }) {
  const clan = CLANS[tag]
  const v = useCountUp(score)
  return (
    <Panel className="p-5">
      <span className="absolute left-0 top-0 h-full w-[3px]" style={{ background: clan.color }} />
      <div className="mb-3 flex items-center gap-2">
        <span className="size-3 rounded-[2px]" style={{ background: clan.color }} />
        <span className="font-display text-sm uppercase tracking-wider" style={{ color: clan.color }}>{clan.tag}</span>
        <span className="text-xs text-muted-foreground">{clan.name}</span>
      </div>
      <div className="font-display text-4xl font-black tabular-nums" style={{ color: clan.color }}>{v}</div>
      <div className="mt-1 text-xs text-muted-foreground">Saisonpunkte · {wins} Turniersiege</div>
    </Panel>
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

  if (loading) return <div className="text-sm text-muted-foreground">Verbinde mit Firebase…</div>

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.3em] text-primary">Season 26 · Velen</p>
          <h1 className="font-display text-5xl uppercase leading-none text-foreground">Spieler</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setShowTeams(v => !v)}
            className={`inline-flex items-center gap-1.5 rounded-sm border px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-widest transition-colors ${
              showTeams ? 'border-primary/60 bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:text-foreground'
            }`}
          >
            <Dices className="size-3.5" /> Teams
          </button>
          <div className="flex gap-1 rounded-sm border border-border bg-surface p-1">
            {SORT_OPTS.map(o => (
              <button
                key={o.key}
                onClick={() => setSortKey(o.key)}
                className={`rounded-[2px] px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-widest transition-colors ${
                  sortKey === o.key ? 'bg-surface-2 text-foreground' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {o.label}
              </button>
            ))}
          </div>
          <div className="flex gap-1 rounded-sm border border-border bg-surface p-1">
            {[{ id: 'cards', icon: LayoutGrid }, { id: 'table', icon: List }].map(({ id, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setView(id)}
                className={`rounded-[2px] px-3 py-1.5 transition-colors ${
                  view === id ? 'bg-surface-2 text-foreground' : 'text-muted-foreground hover:text-foreground'
                }`}
                title={id === 'cards' ? 'Karten' : 'Tabelle'}
              >
                <Icon className="size-4" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {showTeams && <TeamDrawPanel players={PLAYERS} />}

      <div className="grid grid-cols-2 gap-4">
        {['KKK', 'AE'].map(tag => {
          const cps  = players.filter(p => p.clan === tag)
          const wins = cps.reduce((s, p) => s + p.won, 0)
          return <ClanComparison key={tag} tag={tag} score={clanScore[tag]} wins={wins} />
        })}
      </div>

      {view === 'cards' ? (
        [{ tag: 'KKK', list: kkk }, { tag: 'AE', list: ae }].map(({ tag, list }) => (
          <section key={tag}>
            <h2 className="mb-5 flex items-center gap-3 font-display text-base uppercase tracking-wide" style={{ color: CLANS[tag].color }}>
              <span className="h-4 w-1 rounded-full" style={{ background: CLANS[tag].color }} />
              {CLANS[tag].name} [{tag}]
            </h2>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-4">
              {list.map(s => (
                <Link key={s.id} to={`/players/${s.id}`} className="block transition-transform hover:scale-[1.01]">
                  <PlayerCard stats={s} />
                </Link>
              ))}
            </div>
          </section>
        ))
      ) : (
        <Panel className="overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-surface">
                <th className="px-5 py-3 text-left font-mono text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Spieler</th>
                {SORT_OPTS.map(o => (
                  <th
                    key={o.key}
                    onClick={() => setSortKey(o.key)}
                    className={`cursor-pointer px-4 py-3 text-right font-mono text-[11px] font-bold uppercase tracking-widest transition-colors ${
                      sortKey === o.key ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {o.label}{sortKey === o.key ? ' ↓' : ''}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sorted(players).filter(p => p.played > 0).map((p, i) => {
                const clan = CLANS[p.clan]
                return (
                  <tr key={p.id} className="border-t border-border/50 transition-colors hover:bg-surface-2/50">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <span className="w-4 text-right font-mono text-muted-foreground">{i + 1}</span>
                        <span className="size-2 rounded-[1px]" style={{ background: clan?.color }} />
                        <Link to={`/players/${p.id}`} className="font-semibold text-foreground transition-colors hover:text-primary">
                          {p.name}
                        </Link>
                        <span className="font-mono text-[10px] font-bold tracking-widest" style={{ color: clan?.color }}>[{p.clan}]</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-bold tabular-nums text-primary">{p.points}</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-foreground">{p.won}</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-foreground">{p.finals}</td>
                    <td className={`px-4 py-3 text-right font-mono tabular-nums ${p.winRate >= 50 ? 'text-success' : 'text-ae'}`}>{p.winRate}%</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-muted-foreground">{p.matchWins}</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-muted-foreground">{p.played}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </Panel>
      )}

      <div className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
        <Users className="mt-0.5 size-3.5 shrink-0" />
        Punkte je Turnier — Champion 10 · Finale 6 · Halbfinale 3 · Teilnahme 1. FFA: 10/6/4/2, danach 1.
      </div>
    </div>
  )
}
