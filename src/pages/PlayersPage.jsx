import { useState } from 'react'
import { useTournaments } from '../hooks/useFirestore'
import { deriveStats, deriveClanScore } from '../engine/stats'
import { useScoring } from '../contexts/SettingsContext'
import PlayerCard from '../components/PlayerCard'
import { PLAYERS, CLANS } from '../config'

const SORT_OPTS = [
  { key: 'points',      label: 'Punkte'    },
  { key: 'won',         label: 'Siege'     },
  { key: 'finals',      label: 'Finals'    },
  { key: 'winRate',     label: 'Win %'     },
  { key: 'matchWins',   label: 'Match-W'   },
  { key: 'played',      label: 'Gespielt'  },
]

export default function PlayersPage() {
  const { tournaments, loading } = useTournaments()
  const { scoring } = useScoring()
  const { players, kings } = deriveStats(tournaments, scoring)
  const clanScore = deriveClanScore(players)

  const [sortKey, setSortKey] = useState('points')
  const [view, setView]       = useState('cards') // 'cards' | 'table'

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

      {/* Clan comparison */}
      <div className="grid grid-cols-2 gap-4">
        {['KKK', 'AE'].map(tag => {
          const clan = CLANS[tag]
          const cps = players.filter(p => p.clan === tag)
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
                {list.map(s => <PlayerCard key={s.id} stats={s} />)}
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
                        <span className="font-semibold text-white">{p.name}</span>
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
