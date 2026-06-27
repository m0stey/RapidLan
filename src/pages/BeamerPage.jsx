import { useState, useEffect, useRef } from 'react'
import { Swords, Crown, Check, Trophy } from 'lucide-react'
import { useTournaments } from '../hooks/useFirestore'
import { deriveStats, deriveClanScore } from '../engine/stats'
import { useScoring } from '../contexts/SettingsContext'
import { useGames } from '../contexts/GamesContext'
import { CLANS } from '../config'
import { roundLabel } from '../engine/bracket'
import { GameIcon } from '../lib/gameIcon'
import { useCountUp } from '../lib/useCountUp'

const DURATION = 20000

function BigScore({ value, color }) {
  const v = useCountUp(value, { duration: 1400 })
  return (
    <div className="font-display font-black leading-none tabular-nums" style={{ fontSize: '10rem', color }}>
      {v}
    </div>
  )
}

function SlideClanWar({ kkkScore, aeScore }) {
  const total  = kkkScore + aeScore
  const kkkPct = total === 0 ? 50 : Math.round((kkkScore / total) * 100)
  const aePct  = 100 - kkkPct
  const leader = kkkScore === aeScore ? null : kkkScore > aeScore ? CLANS.KKK : CLANS.AE

  return (
    <div className="flex h-full flex-col items-center justify-center gap-12">
      <div className="flex items-center gap-4 font-display text-2xl uppercase tracking-[0.4em] text-muted-foreground">
        <Swords className="size-6" /> Clan War <Swords className="size-6" />
      </div>
      <div className="flex items-end gap-20">
        <div className="text-center">
          <BigScore value={kkkScore} color={CLANS.KKK.color} />
          <div className="mt-4 font-display text-xl uppercase tracking-widest text-foreground/80">Kuhl Kids Klub</div>
          <div className="mt-1 font-mono text-sm tracking-widest text-muted-foreground">KKK</div>
        </div>
        <div className="pb-12 font-display text-5xl text-muted-foreground/40">VS</div>
        <div className="text-center">
          <BigScore value={aeScore} color={CLANS.AE.color} />
          <div className="mt-4 font-display text-xl uppercase tracking-widest text-foreground/80">Alpha Erpel</div>
          <div className="mt-1 font-mono text-sm tracking-widest text-muted-foreground">AE</div>
        </div>
      </div>
      <div className="flex h-5 w-[480px] overflow-hidden rounded-full bg-surface-2">
        <div className="transition-all duration-700" style={{ width: `${kkkPct}%`, background: CLANS.KKK.color }} />
        <div className="transition-all duration-700" style={{ width: `${aePct}%`, background: CLANS.AE.color }} />
      </div>
      <div className="font-display text-lg uppercase tracking-widest" style={{ color: leader?.color ?? '#8b8ba8' }}>
        {total === 0
          ? 'Noch keine Punkte'
          : leader
            ? `Führung: ${leader.name}`
            : 'Gleichstand'}
      </div>
    </div>
  )
}

function SlideRankings({ players }) {
  const top = [...players].filter(p => p.played > 0).sort((a, b) => b.points - a.points).slice(0, 8)

  return (
    <div className="flex h-full flex-col gap-8 py-6">
      <div className="flex items-center justify-center gap-3 font-display text-xl uppercase tracking-[0.4em] text-muted-foreground">
        <Trophy className="size-6" /> Saison-Rangliste
      </div>
      {top.length === 0 ? (
        <div className="flex flex-1 items-center justify-center font-display text-xl text-muted-foreground">
          Noch keine Punkte — startet euer erstes Turnier.
        </div>
      ) : (
        <div className="mx-auto w-full max-w-2xl flex-1 space-y-3">
          {top.map((p, i) => {
            const clan = CLANS[p.clan]
            return (
              <div key={p.id} className="flex items-center gap-5 rounded-sm border-l-4 bg-card px-8 py-4"
                style={{ borderColor: i === 0 ? '#f97316' : 'transparent' }}>
                <span className={`w-8 text-right font-display text-2xl tabular-nums ${i === 0 ? 'text-primary' : 'text-muted-foreground'}`}>{i + 1}</span>
                <span className="flex w-7 justify-center">{i === 0 && <Crown className="size-6 text-primary" />}</span>
                <span className="flex-1 font-display text-2xl uppercase text-foreground">{p.name}</span>
                <span className="font-mono text-base font-bold tracking-widest" style={{ color: clan?.color }}>[{p.clan}]</span>
                <span className="w-14 text-right font-display text-2xl font-bold tabular-nums text-primary">{p.points}</span>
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
    <div className="flex h-full flex-col gap-8 py-6">
      <div className="flex items-center justify-center gap-3 font-display text-xl uppercase tracking-[0.4em] text-muted-foreground">
        <Crown className="size-6" /> Könige der Disziplinen
      </div>
      {entries.length === 0 ? (
        <div className="flex flex-1 items-center justify-center font-display text-xl text-muted-foreground">
          Noch keine Champions gekrönt.
        </div>
      ) : (
        <div className="mx-auto grid w-full max-w-4xl grid-cols-3 content-start gap-5">
          {entries.map(([game, k]) => {
            const g    = games.find(x => x.name === game) ?? null
            const clan = CLANS[k.clan]
            return (
              <div key={game} className="rounded-sm border border-border bg-card p-6 text-center">
                <div className="mb-3 flex justify-center text-primary">
                  <GameIcon game={g} className="size-12" strokeWidth={1.5} />
                </div>
                <div className="mb-2 font-mono text-sm tracking-widest text-muted-foreground">{game}</div>
                <div className="font-display text-2xl uppercase text-foreground">{k.name}</div>
                <div className="mt-2 font-mono text-sm tracking-widest" style={{ color: clan?.color }}>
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
  const game     = games.find(g => g.name === tournament.gameName) ?? null
  const partById = Object.fromEntries(tournament.participants.map(p => [p.id, p]))

  const Heading = ({ children }) => (
    <div className="flex items-center justify-center gap-3 font-display text-xl uppercase tracking-[0.4em] text-muted-foreground">
      <GameIcon game={game} className="size-6 text-primary" /> {children}
    </div>
  )

  if (tournament.format === 'ffa') {
    return (
      <div className="flex h-full flex-col gap-8 py-6">
        <Heading>{tournament.gameName} — FFA</Heading>
        <div className="mx-auto w-full max-w-xl space-y-2">
          {tournament.ranking.map((pid, i) => {
            const p    = partById[pid]
            const clan = CLANS[p?.clan]
            return (
              <div key={pid} className="flex items-center gap-5 rounded-sm border-l-4 bg-card px-8 py-4"
                style={{ borderColor: i === 0 ? '#f97316' : 'transparent' }}>
                <span className={`w-6 font-display text-2xl tabular-nums ${i === 0 ? 'text-primary' : 'text-muted-foreground'}`}>{i + 1}</span>
                <span className="flex w-6 justify-center">{i === 0 && <Crown className="size-6 text-primary" />}</span>
                <span className="flex-1 font-display text-2xl uppercase text-foreground">{p?.name ?? pid}</span>
                <span className="font-mono text-base font-bold tracking-widest" style={{ color: clan?.color }}>[{p?.clan}]</span>
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  const { rounds } = tournament.bracket
  return (
    <div className="flex h-full flex-col gap-6 py-6">
      <Heading>{tournament.gameName} — Bracket</Heading>
      <div className="flex flex-1 items-start gap-8 overflow-x-auto px-4">
        {rounds.map((round, rIdx) => (
          <div key={rIdx} className="flex min-w-[180px] flex-col">
            <div className={`mb-5 text-center font-display text-sm uppercase tracking-widest ${rIdx === rounds.length - 1 ? 'text-primary' : 'text-muted-foreground'}`}>
              {roundLabel(rIdx, rounds.length)}
            </div>
            <div className="flex flex-col" style={{ gap: `${Math.pow(2, rIdx) * 2}rem` }}>
              {round.map((match, mIdx) => {
                const playerA = partById[match.a]
                const playerB = partById[match.b]
                return (
                  <div key={mIdx} className="w-44 overflow-hidden rounded-sm border border-border bg-card">
                    {[[playerA, match.a], [playerB, match.b]].map(([p, id], si) => (
                      <div key={si}
                        className={`flex items-center justify-between px-4 py-3 font-display text-base
                          ${match.winner === id ? 'bg-primary/15 text-foreground' : 'text-muted-foreground'}
                          ${si === 0 ? 'border-b border-border' : ''}`}>
                        <span>{p?.name ?? (id ? '?' : 'BYE')}</span>
                        {match.winner === id && <Check className="size-4 text-primary" strokeWidth={3} />}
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
      className="absolute inset-0 z-50 flex cursor-pointer items-center justify-center"
      style={{ background: `${clan?.color ?? '#000'}1f` }}
      onClick={onDismiss}
    >
      <div className="animate-match-alert space-y-6 px-16 text-center">
        <div className="font-display text-xl uppercase tracking-[0.5em] text-muted-foreground">Turnier abgeschlossen</div>
        <div className="flex justify-center">
          <Crown className="size-28" style={{ color: clan?.color ?? '#f97316' }} strokeWidth={1.5} />
        </div>
        <div className="font-display font-black uppercase tracking-widest"
          style={{ fontSize: '7rem', color: clan?.color ?? '#f97316', lineHeight: 1 }}>
          {alert.champion}
        </div>
        <div className="font-display text-2xl uppercase tracking-widest text-foreground/70">
          gewinnt {alert.gameName}
        </div>
        <div className="font-mono text-sm tracking-widest" style={{ color: clan?.color }}>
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
    ...recent.map(t => `${t.champion} gewinnt ${t.gameName}`),
    `KKK ${clanScore.KKK} Punkte`,
    `AE ${clanScore.AE} Punkte`,
    `RapidLan Velen · Season 2026`,
  ]
  const text = parts.join('   ·   ')

  return (
    <div className="absolute bottom-12 left-0 right-0 z-30 h-7 overflow-hidden border-t border-border">
      <div className="animate-ticker whitespace-nowrap px-4 py-1 font-mono text-xs tracking-widest text-muted-foreground">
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

  const [idx, setIdx]           = useState(0)
  const [animKey, setAnimKey]   = useState(0)
  const [flashKey, setFlashKey] = useState(null)
  const [matchAlert, setMatchAlert] = useState(null)

  const prevHash      = useRef(null)
  const prevStatusMap = useRef(null)

  useEffect(() => {
    if (loading) return

    const statusMap = Object.fromEntries(tournaments.map(t => [t.id, t.status]))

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
      if (e.key === 'Escape')     setMatchAlert(null)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [total])

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="font-display text-2xl uppercase tracking-widest text-muted-foreground">Verbinde…</div>
      </div>
    )
  }

  const slide   = slides[idx]
  const activeT = slide?.startsWith('bracket:')
    ? tournaments.find(t => t.id === slide.replace('bracket:', ''))
    : null

  return (
    <div
      className="relative min-h-screen cursor-pointer select-none overflow-hidden bg-background text-foreground"
      onClick={() => !matchAlert && advance(1)}
    >
      {flashKey !== null && (
        <div
          key={flashKey}
          className="pointer-events-none absolute inset-0 z-40 animate-beamer-flash"
          style={{ background: 'rgba(255,255,255,0.07)' }}
        />
      )}

      {matchAlert && <MatchAlert alert={matchAlert} onDismiss={() => setMatchAlert(null)} />}

      {/* Header bar */}
      <div className="absolute left-0 right-0 top-0 z-20 flex items-center justify-between px-12 py-5">
        <div className="font-display text-xl uppercase tracking-widest">
          Rapid<span className="text-primary">Lan</span>
          <span className="ml-3 text-sm text-muted-foreground">Velen · Season 2026</span>
        </div>
        <div className="font-mono text-xs tracking-widest text-muted-foreground">← → oder Klick</div>
      </div>

      {/* Slide content */}
      <div className="absolute inset-0 flex flex-col px-12 pb-20 pt-16">
        {slide === 'clanwar'  && <SlideClanWar kkkScore={clanScore.KKK} aeScore={clanScore.AE} />}
        {slide === 'rankings' && <SlideRankings players={players} />}
        {slide === 'kings'    && <SlideKings kings={kings} games={games} />}
        {activeT              && <SlideActiveBracket tournament={activeT} games={games} />}
      </div>

      <Ticker tournaments={tournaments} clanScore={clanScore} />

      {/* Dot navigation */}
      <div className="absolute bottom-5 left-0 right-0 z-20 flex items-center justify-center gap-2">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={e => { e.stopPropagation(); setIdx(i); setAnimKey(k => k + 1) }}
            className={`rounded-full transition-all duration-300 ${i === idx ? 'h-2 w-5 bg-foreground' : 'size-2 bg-muted-foreground/40 hover:bg-muted-foreground'}`}
          />
        ))}
      </div>

      {/* Progress bar */}
      <div className="absolute bottom-0 left-0 right-0 z-20 h-1 bg-surface-2">
        <div
          key={animKey}
          className="h-full bg-primary"
          style={{ animation: `beamerProgress ${DURATION}ms linear forwards` }}
        />
      </div>
    </div>
  )
}
