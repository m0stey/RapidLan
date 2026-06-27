import { useState } from 'react'
import { useTournaments } from '../hooks/useFirestore'
import { CLANS, isTeamFormat, FORMATS } from '../config'
import { useGames } from '../contexts/GamesContext'
import { getChampion } from '../engine/bracket'

function BracketReadonly({ bracket, participants }) {
  const partById = Object.fromEntries(participants.map(p => [p.id, p]))
  const { rounds } = bracket
  const totalRounds = rounds.length

  const label = (rIdx) => {
    const rem = totalRounds - rIdx
    if (rem === 1) return 'Finale'
    if (rem === 2) return 'HF'
    if (rem === 3) return 'VF'
    return `R${rIdx + 1}`
  }

  return (
    <div className="flex gap-6 overflow-x-auto pb-2">
      {rounds.map((round, rIdx) => (
        <div key={rIdx} className="flex flex-col min-w-fit">
          <div className={`text-center text-xs font-display tracking-widest uppercase mb-3
            ${rIdx === totalRounds - 1 ? 'text-primary' : 'text-muted-foreground'}`}>
            {label(rIdx)}
          </div>
          <div className="flex flex-col" style={{ gap: `${Math.pow(2, rIdx) * 0.5}rem` }}>
            {round.map((m, mIdx) => {
              const pa = m.a ? partById[m.a] : null
              const pb = m.b ? partById[m.b] : null
              return (
                <div key={mIdx} className="bg-surface border border-border rounded-lg overflow-hidden min-w-[150px]">
                  {[{ pid: m.a, p: pa }, { pid: m.b, p: pb }].map(({ pid, p }, si) => {
                    const isWinner = m.winner === pid
                    const clan = p ? CLANS[p.clan] : null
                    return (
                      <div key={si}>
                        {si === 1 && <div className="border-t border-border" />}
                        <div className={`px-3 py-2 flex items-center gap-2 text-sm
                          ${isWinner ? 'bg-white/8' : ''}
                          ${m.winner && !isWinner && pid ? 'opacity-40' : ''}
                        `}>
                          {clan && <span className="w-1.5 h-1.5 rounded-sm shrink-0" style={{ background: clan.color }} />}
                          <span className={`font-semibold truncate ${pid ? 'text-foreground' : 'text-muted-foreground'}`}>
                            {p?.name ?? (pid ? pid : '—')}
                          </span>
                          {isWinner && <span className="ml-auto text-primary text-xs">👑</span>}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}

export default function HistoryPage() {
  const { tournaments, loading, deleteTournament } = useTournaments()
  const { games } = useGames()
  const [open, setOpen]         = useState(null)
  const [confirm, setConfirm]   = useState(null)

  const done = tournaments.filter(t => t.status === 'done')

  if (loading) return <div className="text-muted-foreground text-sm">Verbinde mit Firebase…</div>

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-black text-foreground tracking-widest">VERLAUF</h1>

      {done.length === 0 ? (
        <div className="text-muted-foreground text-sm">Noch keine abgeschlossenen Turniere.</div>
      ) : (
        <div className="space-y-2">
          {done.map(t => {
            const game    = games.find(g => g.name === t.gameName) ?? null
            const champId = t.format === 'ffa' ? t.ranking?.[0] : getChampion(t.bracket)
            const champ   = t.participants.find(p => p.id === champId)
            const clan    = champ ? CLANS[champ.clan] : null
            const isOpen  = open === t.id

            return (
              <div key={t.id} className="bg-card border border-border rounded-xl overflow-hidden">
                <div
                  className="flex items-center gap-4 px-5 py-4 cursor-pointer hover:bg-white/2 transition-colors"
                  onClick={() => setOpen(isOpen ? null : t.id)}
                >
                  <span className="text-xl">{game?.icon ?? '🎮'}</span>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-foreground">{t.gameName}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      {t.format === 'ffa' ? 'FFA' : (FORMATS.find(f => f.id === t.format)?.id?.toUpperCase() ?? 'Bracket')}
                      {' · '}
                      {t.participants.length} {isTeamFormat(t.format) ? 'Teams' : 'Spieler'}
                    </div>
                  </div>
                  {champ && (
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-primary">👑</span>
                      <span className="font-semibold text-foreground">{champ.name}</span>
                      {clan && <span className="text-xs font-display" style={{ color: clan.color }}>[{champ.clan}]</span>}
                    </div>
                  )}
                  <span className="text-muted-foreground text-xs ml-2">{isOpen ? '▲' : '▼'}</span>
                </div>

                {isOpen && (
                  <div className="border-t border-border px-5 py-4 space-y-4 bg-bg">
                    {t.format === 'ffa' ? (
                      <div className="space-y-2">
                        {t.ranking.map((pid, i) => {
                          const p = t.participants.find(x => x.id === pid)
                          const c = p ? CLANS[p.clan] : null
                          return (
                            <div key={pid} className="flex items-center gap-3 text-sm">
                              <span className="font-display text-muted-foreground w-5 text-right">{i + 1}.</span>
                              {c && <span className="w-2 h-2 rounded-sm" style={{ background: c.color }} />}
                              <span className="font-semibold text-foreground">{p?.name ?? pid}</span>
                              {c && <span className="text-xs font-display" style={{ color: c.color }}>[{p.clan}]</span>}
                            </div>
                          )
                        })}
                      </div>
                    ) : t.bracket ? (
                      <BracketReadonly bracket={t.bracket} participants={t.participants} />
                    ) : null}

                    <div className="flex justify-end">
                      {confirm === t.id ? (
                        <div className="flex items-center gap-3">
                          <span className="text-xs text-muted-foreground">Wirklich löschen?</span>
                          <button onClick={() => { deleteTournament(t.id); setConfirm(null) }}
                            className="px-3 py-1.5 text-xs font-display tracking-wider border border-danger/40 text-danger hover:bg-danger/10 rounded-lg transition-colors">
                            LÖSCHEN
                          </button>
                          <button onClick={() => setConfirm(null)}
                            className="px-3 py-1.5 text-xs font-display tracking-wider border border-border text-muted-foreground hover:text-secondary rounded-lg transition-colors">
                            ABBRECHEN
                          </button>
                        </div>
                      ) : (
                        <button onClick={e => { e.stopPropagation(); setConfirm(t.id) }}
                          className="text-xs text-muted-foreground hover:text-danger transition-colors font-display tracking-wider">
                          ✕ Löschen
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
