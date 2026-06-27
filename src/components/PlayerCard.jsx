import { CLANS } from '../config'
import { useGames } from '../contexts/GamesContext'

export default function PlayerCard({ stats }) {
  const { name, clan, won, finals, points, played, winRate, bestGame } = stats
  const { games }   = useGames()
  const clanConfig  = CLANS[clan]
  const bestGameObj = bestGame ? (games.find(g => g.name === bestGame) ?? null) : null

  return (
    <div
      className="bg-card rounded-xl p-5 space-y-4 transition-colors border"
      style={{ borderColor: `${clanConfig?.color ?? '#3f3f46'}40` }}
      onMouseEnter={e => e.currentTarget.style.borderColor = `${clanConfig?.color ?? '#3f3f46'}90`}
      onMouseLeave={e => e.currentTarget.style.borderColor = `${clanConfig?.color ?? '#3f3f46'}40`}
    >
      <div className="flex items-start justify-between">
        <div>
          <div className="font-display font-bold text-lg text-foreground leading-tight">{name}</div>
          <div className="text-xs tracking-widest mt-0.5" style={{ color: clanConfig?.color }}>
            [{clan}] {clanConfig?.name}
          </div>
        </div>
        {won > 0 && (
          <div className="text-right shrink-0">
            <div className="text-xl leading-none">👑</div>
            <div className="text-primary text-xs font-bold mt-1">{won}×</div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-y-3 gap-x-2 text-sm border-t border-border pt-4">
        <div>
          <div className="text-muted-foreground text-xs uppercase tracking-wider">Punkte</div>
          <div className="font-display font-bold text-primary mt-0.5">{points}</div>
        </div>
        <div>
          <div className="text-muted-foreground text-xs uppercase tracking-wider">Win Rate</div>
          <div className={`font-semibold mt-0.5 ${winRate >= 50 ? 'text-success' : played > 0 ? 'text-danger' : 'text-muted-foreground'}`}>
            {played > 0 ? `${winRate}%` : '—'}
          </div>
        </div>
        <div>
          <div className="text-muted-foreground text-xs uppercase tracking-wider">Finals</div>
          <div className="font-semibold text-foreground mt-0.5">{finals}</div>
        </div>
        <div>
          <div className="text-muted-foreground text-xs uppercase tracking-wider">Best Game</div>
          <div className="font-semibold text-secondary mt-0.5 text-xs">
            {bestGameObj ? `${bestGameObj.icon} ${bestGameObj.name}` : bestGame ?? '—'}
          </div>
        </div>
      </div>
    </div>
  )
}
