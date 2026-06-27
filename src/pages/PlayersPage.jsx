import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useTournaments, useDrinks } from '../hooks/useFirestore'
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

function DrinkTracker() {
  const { drinks, addDrink, resetPlayer, resetAll } = useDrinks()
  const allIds = PLAYERS.map(p => p.id)

  return (
    <div className="bg-card border border-border rounded-xl p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-xs tracking-widest uppercase text-muted-foreground">
          ☕ Koffein &amp; 🍺 Promille-Tracker
        </h2>
        <button onClick={() => resetAll(allIds)}
          className="px-3 py-1.5 border border-border text-muted-foreground font-display text-xs tracking-widest rounded-lg hover:text-secondary hover:border-border-strong transition-colors">
          Reset alle
        </button>
      </div>

      <div className="space-y-2">
        {['KKK', 'AE'].map(tag => {
          const clan = CLANS[tag]
          const clanPlayers = PLAYERS.filter(p => p.clan === tag)
          return (
            <div key={tag}>
              <div className="text-[10px] font-display tracking-widest mb-2 uppercase" style={{ color: clan.color }}>
                {clan.tag}
              </div>
              <div className="grid grid-cols-1 gap-1">
                {clanPlayers.map(p => {
                  const d = drinks[p.id] ?? { koffein: 0, promille: 0 }
                  return (
                    <div key={p.id} className="flex items-center gap-3 bg-surface border border-border rounded-lg px-4 py-2">
                      <span className="flex-1 text-sm font-semibold text-foreground min-w-0">{p.name}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">☕</span>
                        <span className="font-display text-primary w-5 text-center text-sm">{d.koffein}</span>
                        <button onClick={() => addDrink(p.id, 'koffein')}
                          className="px-2 py-0.5 rounded border border-amber-400/30 text-primary text-xs hover:bg-amber-400/10 transition-colors">
                          +
                        </button>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">🍺</span>
                        <span className="font-display text-ae w-5 text-center text-sm">{d.promille}</span>
                        <button onClick={() => addDrink(p.id, 'promille')}
                          className="px-2 py-0.5 rounded border border-ae/30 text-ae text-xs hover:bg-ae/10 transition-colors">
                          +
                        </button>
                      </div>
                      <button onClick={() => resetPlayer(p.id)}
                        className="text-muted-foreground hover:text-secondary text-xs ml-1 transition-colors" title="Reset">
                        ✕
                      </button>
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function PutzRoulette() {
  const [result, setResult] = useState(null)
  const [spinning, setSpinning] = useState(false)
  const [displayName, setDisplayName] = useState('')
  const intervalRef = useRef(null)

  function spin() {
    if (spinning) return
    setSpinning(true)
    setResult(null)
    let ticks = 0
    const total = 25 + Math.floor(Math.random() * 15)
    intervalRef.current = setInterval(() => {
      const rnd = PLAYERS[Math.floor(Math.random() * PLAYERS.length)]
      setDisplayName(rnd.name)
      ticks++
      if (ticks >= total) {
        clearInterval(intervalRef.current)
        const winner = PLAYERS[Math.floor(Math.random() * PLAYERS.length)]
        setDisplayName(winner.name)
        setResult(winner)
        setSpinning(false)
      }
    }, 80)
  }

  useEffect(() => () => clearInterval(intervalRef.current), [])

  return (
    <div className="bg-card border border-border rounded-xl p-6 space-y-4">
      <h2 className="font-display text-xs tracking-widest uppercase text-muted-foreground">🧹 Putz-Roulette</h2>
      <div className="flex items-center gap-6">
        <button onClick={spin} disabled={spinning}
          className="px-5 py-2.5 border border-kkk/40 text-kkk font-display text-xs tracking-widest rounded-lg hover:bg-kkk/10 disabled:opacity-40 transition-colors whitespace-nowrap">
          {spinning ? 'DREHT…' : '🎰 WÜRFELN'}
        </button>
        {(spinning || result) && (
          <div className="flex-1 text-center">
            <div className={`font-display text-2xl font-black tracking-widest transition-all
              ${result ? 'text-primary' : 'text-secondary'}`}>
              {displayName || '?'}
            </div>
            {result && (
              <div className="text-xs mt-1" style={{ color: CLANS[result.clan]?.color }}>
                muss den Müll rausbringen! 🗑️
              </div>
            )}
          </div>
        )}
        {!spinning && !result && (
          <div className="flex-1 text-center text-muted-foreground text-sm font-display tracking-widest">
            Wer putzt nach der LAN?
          </div>
        )}
      </div>
    </div>
  )
}

const PUNISHMENTS = [
  '5 Liegestütze vor allen',
  'Nächste Runde zahlt der Verlierer',
  'Peinlichstes Lied auf dem Beamer singen',
  '10 Sekunden TikTok-Dance',
  'Den Gewinner 1 Minute lang loben',
  '1 Energy-Drink auf Ex',
  'Benutzt 10 Minuten lang eine Maus mit der falschen Hand',
  'Macht für 1 Spiel das Mikrofon an und kommentiert',
  'Schreibt im Chat: "GG ich war der schlechteste Spieler"',
  'Trägt für 1h das Loser-Schild 🪧',
  'Erklärt dem Gewinner wie gut er ist (30 Sek.)',
  'Zieht beim nächsten Match mit einer Augenklappe',
]

function WheelOfPunishment() {
  const [result, setResult] = useState(null)
  const [spinning, setSpinning] = useState(false)
  const [displayText, setDisplayText] = useState('')
  const intervalRef = useRef(null)

  function spin() {
    if (spinning) return
    setSpinning(true)
    setResult(null)
    let ticks = 0
    const total = 20 + Math.floor(Math.random() * 12)
    intervalRef.current = setInterval(() => {
      const rnd = PUNISHMENTS[Math.floor(Math.random() * PUNISHMENTS.length)]
      setDisplayText(rnd)
      ticks++
      if (ticks >= total) {
        clearInterval(intervalRef.current)
        const final = PUNISHMENTS[Math.floor(Math.random() * PUNISHMENTS.length)]
        setDisplayText(final)
        setResult(final)
        setSpinning(false)
      }
    }, 120)
  }

  useEffect(() => () => clearInterval(intervalRef.current), [])

  return (
    <div className="bg-card border border-border rounded-xl p-6 space-y-4">
      <h2 className="font-display text-xs tracking-widest uppercase text-muted-foreground">⚡ Wheel of Punishment</h2>
      <div className="space-y-3">
        <button onClick={spin} disabled={spinning}
          className="px-5 py-2.5 border border-danger/40 text-danger font-display text-xs tracking-widest rounded-lg hover:bg-danger/10 disabled:opacity-40 transition-colors whitespace-nowrap">
          {spinning ? 'DREHT…' : '🎰 STRAFE AUSLOSEN'}
        </button>
        {(spinning || result) && (
          <div className={`bg-surface border rounded-xl p-4 transition-all ${result ? 'border-danger/40' : 'border-border'}`}>
            <div className={`font-display text-sm font-bold tracking-wide transition-all ${result ? 'text-danger' : 'text-secondary'}`}>
              {displayText || '?'}
            </div>
            {result && (
              <div className="text-xs mt-2 text-muted-foreground">⚡ Strafe für den Verlierer!</div>
            )}
          </div>
        )}
        {!spinning && !result && (
          <div className="text-muted-foreground text-sm font-display tracking-widest">
            Was bekommt der Verlierer?
          </div>
        )}
      </div>
    </div>
  )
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
        <h2 className="font-display text-xs tracking-widest uppercase text-muted-foreground">Zufällige Teams</h2>
        <button onClick={draw}
          className="px-4 py-2 border border-kkk/40 text-kkk font-display text-xs tracking-widest rounded-lg hover:bg-kkk/10 transition-colors">
          {teams ? '↺ NEU WÜRFELN' : '🎲 WÜRFELN'}
        </button>
      </div>

      {teams && (
        <div className="grid grid-cols-2 gap-4">
          {teams.map((team, ti) => {
            const color = ti === 0 ? '#38bdf8' : '#fb923c'
            return (
              <div key={ti} className="rounded-xl border p-4" style={{ borderColor: `${color}30`, background: `${color}06` }}>
                <div className="font-display text-xs tracking-widest mb-3" style={{ color }}>TEAM {ti + 1}</div>
                <div className="space-y-1.5">
                  {team.map(p => {
                    const clan = CLANS[p.clan]
                    return (
                      <div key={p.id} className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-sm shrink-0" style={{ background: clan.color }} />
                        <span className="text-sm font-semibold text-foreground">{p.name}</span>
                        <span className="text-xs font-display ml-auto" style={{ color: clan.color }}>[{p.clan}]</span>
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

  const [sortKey, setSortKey]     = useState('points')
  const [view, setView]           = useState('cards')
  const [showTeams, setShowTeams] = useState(false)
  const [showDrinks, setShowDrinks] = useState(false)
  const [showPutz, setShowPutz]   = useState(false)
  const [showPunish, setShowPunish] = useState(false)

  function sorted(arr) {
    return [...arr].sort((a, b) => b[sortKey] - a[sortKey] || b.points - a.points)
  }

  const kkk = sorted(players.filter(p => p.clan === 'KKK'))
  const ae  = sorted(players.filter(p => p.clan === 'AE'))

  if (loading) return <div className="text-muted-foreground text-sm">Verbinde mit Firebase…</div>

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <h1 className="font-display text-2xl font-black text-foreground tracking-widest">SPIELER</h1>
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => setShowTeams(v => !v)}
            className={`px-3 py-1.5 rounded-lg border text-xs font-display tracking-wider transition-colors
              ${showTeams
                ? 'border-kkk/60 bg-kkk/10 text-kkk'
                : 'border-border text-muted-foreground hover:text-secondary hover:border-border-strong'}`}>
            🎲 Teams
          </button>
          <button onClick={() => setShowDrinks(v => !v)}
            className={`px-3 py-1.5 rounded-lg border text-xs font-display tracking-wider transition-colors
              ${showDrinks
                ? 'border-amber-400/60 bg-amber-400/10 text-primary'
                : 'border-border text-muted-foreground hover:text-secondary hover:border-border-strong'}`}>
            ☕ Drinks
          </button>
          <button onClick={() => setShowPutz(v => !v)}
            className={`px-3 py-1.5 rounded-lg border text-xs font-display tracking-wider transition-colors
              ${showPutz
                ? 'border-success/60 bg-success/10 text-success'
                : 'border-border text-muted-foreground hover:text-secondary hover:border-border-strong'}`}>
            🧹 Putz
          </button>
          <button onClick={() => setShowPunish(v => !v)}
            className={`px-3 py-1.5 rounded-lg border text-xs font-display tracking-wider transition-colors
              ${showPunish
                ? 'border-danger/60 bg-danger/10 text-danger'
                : 'border-border text-muted-foreground hover:text-secondary hover:border-border-strong'}`}>
            ⚡ Strafe
          </button>
          <div className="flex gap-1 bg-surface border border-border rounded-lg p-1">
            {SORT_OPTS.map(o => (
              <button key={o.key} onClick={() => setSortKey(o.key)}
                className={`px-3 py-1.5 rounded text-xs font-display tracking-wider transition-colors
                  ${sortKey === o.key ? 'bg-surface-2 text-foreground' : 'text-muted-foreground hover:text-secondary'}`}>
                {o.label}
              </button>
            ))}
          </div>
          <div className="flex gap-1 bg-surface border border-border rounded-lg p-1">
            {['cards', 'table'].map(v => (
              <button key={v} onClick={() => setView(v)}
                className={`px-3 py-1.5 rounded text-xs font-display tracking-wider transition-colors
                  ${view === v ? 'bg-surface-2 text-foreground' : 'text-muted-foreground hover:text-secondary'}`}>
                {v === 'cards' ? '▤ Karten' : '≡ Tabelle'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {showTeams && <TeamDrawPanel players={PLAYERS} />}
      {showDrinks && <DrinkTracker />}
      {showPutz && <PutzRoulette />}
      {showPunish && <WheelOfPunishment />}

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
                <span className="font-display font-bold text-sm tracking-wider" style={{ color: clan.color }}>{clan.tag}</span>
                <span className="text-muted-foreground text-xs">{clan.name}</span>
              </div>
              <div className="font-display text-3xl font-black" style={{ color: clan.color }}>{clanScore[tag]}</div>
              <div className="text-xs text-muted-foreground mt-1">Saisonpunkte · {wins} Turniersiege</div>
            </div>
          )
        })}
      </div>

      {view === 'cards' ? (
        <>
          {[{ tag: 'KKK', list: kkk }, { tag: 'AE', list: ae }].map(({ tag, list }) => (
            <section key={tag}>
              <h2 className="font-display text-xs tracking-widest uppercase mb-5 flex items-center gap-3"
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
                <th className="text-left px-5 py-3 text-xs font-display text-muted-foreground uppercase tracking-wider">Spieler</th>
                {SORT_OPTS.map(o => (
                  <th key={o.key} onClick={() => setSortKey(o.key)}
                    className={`text-right px-4 py-3 text-xs font-display uppercase tracking-wider cursor-pointer transition-colors
                      ${sortKey === o.key ? 'text-primary' : 'text-muted-foreground hover:text-secondary'}`}>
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
                        <span className="text-muted-foreground font-display w-4 text-right">{i + 1}</span>
                        <span className="w-2 h-2 rounded-sm" style={{ background: clan?.color }} />
                        <Link to={`/players/${p.id}`}
                          className="font-semibold text-foreground hover:text-kkk transition-colors">
                          {p.name}
                        </Link>
                        <span className="text-xs font-display" style={{ color: clan?.color }}>[{p.clan}]</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right font-display text-primary font-bold">{p.points}</td>
                    <td className="px-4 py-3 text-right text-secondary">{p.won}</td>
                    <td className="px-4 py-3 text-right text-secondary">{p.finals}</td>
                    <td className={`px-4 py-3 text-right ${p.winRate >= 50 ? 'text-success' : 'text-danger'}`}>{p.winRate}%</td>
                    <td className="px-4 py-3 text-right text-secondary">{p.matchWins}</td>
                    <td className="px-4 py-3 text-right text-muted-foreground">{p.played}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      <div className="text-xs text-muted-foreground leading-relaxed">
        Punkte je Turnier — Champion 10 · Finale 6 · Halbfinale 3 · Teilnahme 1. FFA: 10/6/4/2, danach 1.
      </div>
    </div>
  )
}
