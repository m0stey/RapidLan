import { CLANS } from '../config'
import { useScoring } from '../contexts/SettingsContext'

const medalColor = i =>
  i === 0 ? 'text-primary' : i === 1 ? 'text-secondary' : i === 2 ? 'text-amber-600' : 'text-muted-foreground'

export default function FFAEditor({ tournament, onUpdateRanking }) {
  const { scoring } = useScoring()
  const { ranking, participants } = tournament
  const partById = Object.fromEntries(participants.map(p => [p.id, p]))

  function move(i, dir) {
    const j = i + dir
    if (j < 0 || j >= ranking.length) return
    const next = [...ranking]
    ;[next[i], next[j]] = [next[j], next[i]]
    onUpdateRanking(next)
  }

  return (
    <div className="space-y-3">
      <p className="text-xs text-muted-foreground">Reihenfolge = Endplatzierung. Pfeile zum Sortieren.</p>
      <div className="space-y-2">
        {ranking.map((pid, i) => {
          const p = partById[pid]
          const clan = CLANS[p?.clan]
          const pts = scoring.ffa[i] ?? scoring.ffaDefault
          return (
            <div
              key={pid}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg border transition-colors
                ${i === 0 ? 'border-primary/40 bg-primary/5' : 'border-border bg-surface'}`}
            >
              <span className={`font-display font-bold w-6 text-right ${medalColor(i)}`}>{i + 1}</span>
              <span
                className="w-2 h-2 rounded-sm shrink-0"
                style={{ background: clan?.color ?? '#64748b' }}
              />
              <span className="flex-1 font-semibold text-foreground">{p?.name ?? pid}</span>
              {clan && (
                <span className="text-xs font-display" style={{ color: clan.color }}>
                  [{clan.tag}]
                </span>
              )}
              <span className="text-xs text-muted-foreground font-display w-10 text-right">+{pts}</span>
              <div className="flex flex-col gap-0.5">
                <button
                  onClick={() => move(i, -1)}
                  disabled={i === 0}
                  className="text-muted-foreground hover:text-foreground disabled:opacity-20 disabled:cursor-default px-1 leading-none"
                >▲</button>
                <button
                  onClick={() => move(i, 1)}
                  disabled={i === ranking.length - 1}
                  className="text-muted-foreground hover:text-foreground disabled:opacity-20 disabled:cursor-default px-1 leading-none"
                >▼</button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
