import { Crown } from 'lucide-react'
import { CLANS } from '../config'
import { useGames } from '../contexts/GamesContext'
import { GameIcon } from '../lib/gameIcon'

export default function PlayerCard({ stats }) {
  const { name, clan, won, finals, points, played, winRate, bestGame } = stats
  const { games }   = useGames()
  const clanConfig  = CLANS[clan]
  const bestGameObj = bestGame ? (games.find(g => g.name === bestGame) ?? null) : null
  const color       = clanConfig?.color ?? '#8b8ba8'

  return (
    <div
      className="group relative overflow-hidden rounded-sm border border-border bg-card p-5 transition-colors hover:border-foreground/20"
    >
      <span className="absolute left-0 top-0 h-full w-[3px]" style={{ background: color }} />

      <div className="flex items-start justify-between">
        <div className="min-w-0">
          <div className="truncate font-display text-lg uppercase leading-tight text-foreground">{name}</div>
          <div className="mt-0.5 flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-widest" style={{ color }}>
            <span className="size-1.5 rounded-[1px]" style={{ background: color }} />
            [{clan}] {clanConfig?.name}
          </div>
        </div>
        {won > 0 && (
          <div className="flex shrink-0 items-center gap-1.5 rounded-sm border border-primary/30 bg-primary/10 px-2 py-1 text-primary">
            <Crown className="size-3.5" strokeWidth={2} />
            <span className="font-mono text-xs font-bold tabular-nums">{won}×</span>
          </div>
        )}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-x-2 gap-y-3 border-t border-border pt-4 text-sm">
        <Stat label="Punkte" value={points} className="text-primary" />
        <Stat
          label="Win Rate"
          value={played > 0 ? `${winRate}%` : '—'}
          className={winRate >= 50 ? 'text-success' : played > 0 ? 'text-ae' : 'text-muted-foreground'}
        />
        <Stat label="Finals" value={finals} className="text-foreground" />
        <div>
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Best Game</div>
          <div className="mt-0.5 flex items-center gap-1.5 text-xs font-semibold text-foreground">
            {bestGameObj && <GameIcon game={bestGameObj} className="size-3.5 text-muted-foreground" />}
            <span className="truncate">{bestGameObj ? bestGameObj.name : bestGame ?? '—'}</span>
          </div>
        </div>
      </div>
    </div>
  )
}

function Stat({ label, value, className }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className={`mt-0.5 font-mono font-bold tabular-nums ${className}`}>{value}</div>
    </div>
  )
}
