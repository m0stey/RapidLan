import { useState } from 'react'
import { PLAYERS, CLANS } from '../config'
import { useMvpVoting } from '../hooks/useMvpVoting'

export default function MvpVoting({ tournament }) {
  const { votes, castVote, myVote } = useMvpVoting(tournament.id)
  const [voter, setVoter]           = useState(PLAYERS[0].id)
  const [open, setOpen]             = useState(false)

  if (tournament.status !== 'done') return null

  const voterPlayer    = PLAYERS.find(p => p.id === voter)
  const voterClan      = voterPlayer?.clan ?? null
  const currentVote    = myVote(voter)
  const totalVotes     = Object.values(votes).reduce((a, b) => a + b, 0)

  function handleVote(candidateId) {
    const candidate = PLAYERS.find(p => p.id === candidateId)
    if (candidate?.clan === voterClan) return
    castVote(voter, candidateId)
  }

  const participants = tournament.participants ?? []

  return (
    <div className="bg-surface border border-border rounded-xl p-4 space-y-3">
      <button
        onClick={() => setOpen(v => !v)}
        className="w-full flex items-center justify-between text-left"
      >
        <span className="font-display text-xs text-secondary uppercase tracking-widest">
          🏆 MVP-Voting
        </span>
        <span className="text-muted-foreground text-xs">{open ? '▲' : '▼'}</span>
      </button>

      {open && (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <label className="text-xs text-muted-foreground font-display uppercase tracking-widest whitespace-nowrap">
              Ich bin:
            </label>
            <select
              value={voter}
              onChange={e => setVoter(e.target.value)}
              className="bg-card border border-border rounded px-2 py-1.5 text-xs text-secondary font-semibold"
            >
              {PLAYERS.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
            {currentVote && (
              <span className="text-xs text-primary/80">
                Du hast für <span className="font-semibold text-primary">{currentVote}</span> gestimmt
              </span>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2">
            {participants.map(p => {
              const player     = PLAYERS.find(pl => pl.id === p.id)
              const clan       = player?.clan ?? null
              const clanColor  = CLANS[clan]?.color ?? '#71717a'
              const sameClan   = clan === voterClan
              const isMyVote   = currentVote === p.id
              const count      = votes[p.id] ?? 0

              return (
                <button
                  key={p.id}
                  onClick={() => handleVote(p.id)}
                  disabled={sameClan}
                  title={sameClan ? 'Eigenen Clan nicht wählbar' : undefined}
                  className={`relative flex flex-col items-center gap-1 p-3 rounded-lg border transition-all
                    ${sameClan
                      ? 'opacity-30 cursor-not-allowed border-border bg-card'
                      : isMyVote
                        ? 'border-primary/60 bg-primary/10 cursor-pointer'
                        : 'border-border bg-card hover:border-border-strong cursor-pointer'
                    }`}
                >
                  <span className="font-semibold text-sm" style={{ color: sameClan ? '#52525b' : clanColor }}>
                    {p.name}
                  </span>
                  <span className="text-xs text-muted-foreground font-display">{CLANS[clan]?.tag ?? '?'}</span>
                  {count > 0 && (
                    <span className={`absolute top-1.5 right-1.5 text-xs font-display px-1.5 py-0.5 rounded-full
                      ${isMyVote ? 'bg-primary/20 text-primary' : 'bg-surface-2 text-secondary'}`}>
                      {count}
                    </span>
                  )}
                </button>
              )
            })}
          </div>

          {totalVotes > 0 && (
            <div className="text-xs text-muted-foreground text-right">
              {totalVotes} {totalVotes === 1 ? 'Stimme' : 'Stimmen'} abgegeben
            </div>
          )}
        </div>
      )}
    </div>
  )
}
