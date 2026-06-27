import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTournaments } from '../hooks/useFirestore'
import { deriveStats, deriveClanScore } from '../engine/stats'
import { useScoring } from '../contexts/SettingsContext'
import { useGames } from '../contexts/GamesContext'
import { CLANS } from '../config'
import { roundLabel } from '../engine/bracket'

const DURATION = 20000

function SlideClanWar({ kkkScore, aeScore }) {
  const total  = kkkScore + aeScore
  const kkkPct = total === 0 ? 50 : Math.round((kkkScore / total) * 100)
  const aePct  = 100 - kkkPct
  const leader = kkkScore === aeScore ? null : kkkScore > aeScore ? CLANS.KKK : CLANS.AE

  return (
    <div className="flex flex-col items-center justify-center h-full gap-12">
      <div className="font-display text-2xl tracking-[0.4em] text-muted-foreground uppercase">⚔ CLAN WAR ⚔</div>
      <div className="flex items-end gap-20">
        <div className="text-center">
          <div className="font-display font-black leading-none" style={{ fontSize: '10rem', color: CLANS.KKK.color }}>{kkkScore}</div>
          <div className="font-display text-xl tracking-widest mt-4 text-secondary uppercase">Kuhl Kids Klub</div>
          <div className="font-display text-sm tracking-widest text-muted-foreground mt-1">KKK</div>
        </div>
        <div className="text-muted-foreground font-display text-5xl pb-12">VS</div>
        <div className="text-center">
          <div className="font-display font-black leading-none" style={{ fontSize: '10rem', color: CLANS.AE.color }}>{aeScore}</div>
          <div className="font-display text-xl tracking-widest mt-4 text-secondary uppercase">Alpha Erpel</div>
          <div className="font-display text-sm tracking-widest text-muted-foreground mt-1">AE</div>
        </div>
      </div>
      <div className="w-[480px] h-5 rounded-full overflow-hidden bg-background flex">
        <div className="transition-all duration-700" style={{ width: `${kkkPct}%`, background: CLANS.KKK.color }} />
        <div className="transition-all duration-700" style={{ width: `${aePct}%`, background: CLANS.AE.color }} />
      </div>
      <div className="font-display text-lg tracking-widest" style={{ color: leader?.color ?? '#52525b' }}>
        {total === 0
          ? 'Noch keine Punkte'
          : leader
            ? `FÜHRUNG: ${leader.name.toUpperCase()}`
            : 'GLEICHSTAND'}
      </div>
    </div>
  )
}

function SlideRankings({ players }) {
  const top = [...players].filter(p => p.played > 0).sort((a, b) => b.points - a.points).slice(0, 8)

  return (
    <div className="flex flex-col h-full gap-8 py-6">
      <div className="font-display text-xl tracking-[0.4em] text-muted-foreground uppercase text-center">Saison-Rangliste</div>
      {top.length === 0 ? (
        <div className="flex-1 flex items-center justify-center font-display text-muted-foreground text-xl">
          Noch keine Punkte — startet euer erstes Turnier.
        </div>
      ) : (
        <div className="flex-1 space-y-3 max-w-2xl mx-auto w-full">
          {top.map((p, i) => {
            const clan = CLANS[p.clan]
            return (
              <div key={p.id} className="flex items-center gap-5 bg-background/80 rounded-xl px-8 py-4">
                <span className={`font-display text-2xl w-8 text-right ${i === 0 ? 'text-primary' : 'text-muted-foreground'}`}>{i + 1}</span>
                <span className="text-xl w-7">{i === 0 ? '👑' : ''}</span>
                <span className="flex-1 font-display text-2xl text-foreground">{p.name}</span>
                <span className="font-display text-base" style={{ color: clan?.color }}>[{p.clan}]</span>
                <span className="font-display text-2xl font-bold text-primary w-14 text-right">{p.points}</span>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

function SlideKings({ kings, games }) {
  const entries = Object.entries(kings)

  return (
    <div className="flex flex-col h-full gap-8 py-6">
      <div className="font-display text-xl tracking-[0.4em] text-muted-foreground uppercase text-center">Könige der Disziplinen</div>
      {entries.length === 0 ? (
        <div className="flex-1 flex items-center justify-center font-display text-muted-foreground text-xl">
          Noch keine Champions gekrönt.
        </div>
      ) : (
        <div className="flex-1 grid grid-cols-3 gap-5 max-w-4xl mx-auto w-full content-start">
          {entries.map(([game, k]) => {
            const g    = games.find(x => x.name === game) ?? null
            const clan = CLANS[k.clan]
            return (
              <div key={game} className="bg-background/80 rounded-xl p-6 text-center">
                <div className="text-5xl mb-3">{g?.icon ?? '🎮'}</div>
                <div className="text-muted-foreground text-sm mb-2 tracking-widest">{game}</div>
                <div className="font-display text-2xl text-foreground">{k.name}</div>
                <div className="text-sm mt-2 tracking-widest" style={{ color: clan?.color }}>
                  [{k.clan}] · {k.wins}× Titel
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

function SlideActiveBracket({ tournament, games }) {
  const game       = games.find(g => g.name === tournament.gameName) ?? null
  const partById   = Object.fromEntries(tournament.participants.map(p => [p.id, p]))

  if (tournament.format === 'ffa') {
    return (
      <div className="flex flex-col h-full gap-8 py-6">
        <div className="font-display text-xl tracking-[0.4em] text-muted-foreground uppercase text-center">
          {game?.icon} {tournament.gameName} — FFA
        </div>
        <div className="space-y-2 max-w-xl mx-auto w-full">
          {tournament.ranking.map((pid, i) => {
            const p    = partById[pid]
            const clan = CLANS[p?.clan]
            return (
              <div key={pid} className="flex items-center gap-5 bg-background/80 rounded-xl px-8 py-4">
                <span className={`font-display text-2xl w-6 ${i === 0 ? 'text-primary' : 'text-muted-foreground'}`}>{i + 1}</span>
                <span className="w-6 text-xl">{i === 0 ? '👑' : ''}</span>
                <span className="flex-1 font-display text-2xl text-foreground">{p?.name ?? pid}</span>
                <span className="font-display text-base" style={{ color: clan?.color }}>[{p?.clan}]</span>
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  const { rounds } = tournament.bracket
  return (
    <div className="flex flex-col h-full gap-6 py-6">
      <div className="font-display text-xl tracking-[0.4em] text-muted-foreground uppercase text-center">
        {game?.icon} {tournament.gameName} — Bracket
      </div>
      <div className="flex gap-8 overflow-x-auto items-start px-4 flex-1">
        {rounds.map((round, rIdx) => (
          <div key={rIdx} className="flex flex-col min-w-[180px]">
            <div className={`text-center text-sm font-display tracking-widest uppercase mb-5 ${rIdx === rounds.length - 1 ? 'text-primary' : 'text-muted-foreground'}`}>
              {roundLabel(rIdx, rounds.length)}
            </div>
            <div className="flex flex-col" style={{ gap: `${Math.pow(2, rIdx) * 2}rem` }}>
              {round.map((match, mIdx) => {
                const playerA = partById[match.a]
                const playerB = partById[match.b]
                return (
                  <div key={mIdx} className="bg-background/80 rounded-lg overflow-hidden w-44">
                    {[[playerA, match.a], [playerB, match.b]].map(([p, id], si) => (
                      <div key={si}
                        className={`px-4 py-3 font-display text-base flex items-center justify-between
                          ${match.winner === id ? 'bg-kkk/20 text-foreground' : 'text-muted-foreground'}
                          ${si === 0 ? 'border-b border-border' : ''}`}>
                        <span>{p?.name ?? (id ? '?' : 'BYE')}</span>
                        {match.winner === id && <span className="text-primary text-sm">✓</span>}
                      </div>
                    ))}
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function MatchAlert({ alert, onDismiss }) {
  const clan = CLANS[alert.clan]
  useEffect(() => {
    const t = setTimeout(onDismiss, 6000)
    return () => clearTimeout(t)
  }, [onDismiss])

  return (
    <div
      className="absolute inset-0 z-50 flex items-center justify-center cursor-pointer"
      style={{ background: `${clan?.color ?? '#000'}18` }}
      onClick={onDismiss}
    >
      <div className="animate-match-alert text-center space-y-6 px-16">
        <div className="font-display text-xl tracking-[0.5em] text-muted-foreground uppercase">Turnier abgeschlossen</div>
        <div className="text-8xl">👑</div>
        <div
          className="font-display font-black tracking-widest"
          style={{ fontSize: '7rem', color: clan?.color ?? '#facc15', lineHeight: 1 }}
        >
          {alert.champion}
        </div>
        <div className="font-display text-2xl text-secondary tracking-widest">
          gewinnt {alert.gameName}
        </div>
        <div className="font-display text-sm tracking-widest mt-4" style={{ color: clan?.color }}>
          [{alert.clan}] · {clan?.name}
        </div>
      </div>
    </div>
  )
}

function Ticker({ tournaments, clanScore }) {
  const recent = tournaments.filter(t => t.status === 'done').slice(0, 12)
  if (recent.length === 0) return null

  const parts = [
    ...recent.map(t => `👑 ${t.champion} gewinnt ${t.gameName}`),
    `KKK ${clanScore.KKK} Punkte`,
    `AE ${clanScore.AE} Punkte`,
    `RapidLan Velen · Season 2026`,
  ]
  const text = parts.join('   ·   ')

  return (
    <div className="absolute bottom-12 left-0 right-0 overflow-hidden h-7 z-30 border-t border-border">
      <div className="animate-ticker whitespace-nowrap font-display text-xs text-muted-foreground tracking-widest py-1 px-4">
        {text}
      </div>
    </div>
  )
}

export default function BeamerPage() {
  const { tournaments, loading } = useTournaments()
  const { scoring }              = useScoring()
  const { games }                = useGames()
  const { players, kings }       = deriveStats(tournaments, scoring, games)
  const clanScore                = deriveClanScore(players)

  const active = tournaments.filter(t => t.status === 'active')

  const slides = [
    'clanwar',
    'rankings',
    ...active.map(t => `bracket:${t.id}`),
    Object.keys(kings).length > 0 ? 'kings' : null,
  ].filter(Boolean)

  const navigate = useNavigate()
  const [idx, setIdx]           = useState(0)
  const [animKey, setAnimKey]   = useState(0)
  const [flashKey, setFlashKey] = useState(null)   // non-null = show flash
  const [matchAlert, setMatchAlert] = useState(null)

  // Track previous tournament state for Echtzeit-Flash and Match-Alert
  const prevHash      = useRef(null)
  const prevStatusMap = useRef(null)

  useEffect(() => {
    if (loading) return

    const statusMap = Object.fromEntries(tournaments.map(t => [t.id, t.status]))

    // Match-Alert: tournament just finished
    if (prevStatusMap.current) {
      for (const t of tournaments) {
        if (prevStatusMap.current[t.id] === 'active' && t.status === 'done' && t.champion) {
          const champPart = t.participants.find(p => p.id === t.champion)
          setMatchAlert({ gameName: t.gameName, champion: t.champion, clan: champPart?.clan ?? null })
          break
        }
      }
    }
    prevStatusMap.current = statusMap

    // Echtzeit-Flash: any active bracket/ranking changed
    const hash = JSON.stringify(
      tournaments
        .filter(t => t.status === 'active')
        .map(t => ({ id: t.id, rounds: t.bracket?.rounds, ranking: t.ranking }))
    )
    if (prevHash.current !== null && prevHash.current !== hash) {
      setFlashKey(k => (k ?? 0) + 1)
    }
    prevHash.current = hash
  }, [tournaments, loading])

  const total = slides.length

  useEffect(() => {
    if (total === 0) return
    const timer = setTimeout(() => {
      setIdx(i => (i + 1) % total)
      setAnimKey(k => k + 1)
    }, DURATION)
    return () => clearTimeout(timer)
  }, [idx, total])

  function advance(dir = 1) {
    setIdx(i => (i + dir + total) % total)
    setAnimKey(k => k + 1)
  }

  useEffect(() => {
    const handler = e => {
      if (e.key === 'ArrowRight' || e.key === ' ') advance(1)
      if (e.key === 'ArrowLeft')  advance(-1)
      if (e.key === 'Escape') {
        if (matchAlert) { setMatchAlert(null) }
        else { window.close(); if (!window.closed) navigate('/') }
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [total, matchAlert])

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="font-display text-muted-foreground text-2xl tracking-widest">VERBINDE…</div>
      </div>
    )
  }

  const slide    = slides[idx]
  const activeT  = slide?.startsWith('bracket:')
    ? tournaments.find(t => t.id === slide.replace('bracket:', ''))
    : null

  return (
    <div
      className="min-h-screen bg-black font-display text-foreground select-none cursor-pointer relative overflow-hidden"
      onClick={() => !matchAlert && advance(1)}
    >
      {/* Echtzeit-Flash overlay */}
      {flashKey !== null && (
        <div
          key={flashKey}
          className="absolute inset-0 z-40 pointer-events-none animate-beamer-flash"
          style={{ background: 'rgba(255,255,255,0.07)' }}
        />
      )}

      {/* Match-Alert overlay */}
      {matchAlert && (
        <MatchAlert alert={matchAlert} onDismiss={() => setMatchAlert(null)} />
      )}

      {/* Header bar */}
      <div className="absolute top-0 left-0 right-0 flex justify-between items-center px-12 py-5 z-20">
        <div className="font-display font-black text-xl tracking-widest">
          RAPID<span className="text-kkk">LAN</span>
          <span className="text-muted-foreground ml-3 text-sm">Velen · Season 2026</span>
        </div>
        <div className="text-muted-foreground text-xs tracking-widest">← → Klick · ESC schließen</div>
      </div>

      {/* Slide content */}
      <div className="absolute inset-0 pt-16 pb-20 px-12 flex flex-col">
        {slide === 'clanwar'  && <SlideClanWar kkkScore={clanScore.KKK} aeScore={clanScore.AE} />}
        {slide === 'rankings' && <SlideRankings players={players} />}
        {slide === 'kings'    && <SlideKings kings={kings} games={games} />}
        {activeT              && <SlideActiveBracket tournament={activeT} games={games} />}
      </div>

      {/* Live Ticker */}
      <Ticker tournaments={tournaments} clanScore={clanScore} />

      {/* Dot navigation */}
      <div className="absolute bottom-5 left-0 right-0 flex items-center justify-center gap-2 z-20">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={e => { e.stopPropagation(); setIdx(i); setAnimKey(k => k + 1) }}
            className={`rounded-full transition-all duration-300 ${i === idx ? 'w-5 h-2 bg-white' : 'w-2 h-2 bg-surface-2 hover:bg-surface-2'}`}
          />
        ))}
      </div>

      {/* Progress bar */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-background z-20">
        <div
          key={animKey}
          className="h-full bg-kkk"
          style={{ animation: `beamerProgress ${DURATION}ms linear forwards` }}
        />
      </div>
    </div>
  )
}
