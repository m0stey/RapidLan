import { ChevronUp, ChevronDown, Minus } from 'lucide-react'
import { CLANS } from '../config'

// Consistent clan chip used across dashboard, rankings and cards.
export function ClanTag({ clan, className = '' }) {
  const c = CLANS[clan]
  if (!c) return null
  return (
    <span
      className={`inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-widest ${className}`}
      style={{ color: c.color }}
    >
      <span className="size-1.5 rounded-[1px]" style={{ background: c.color }} />
      {c.tag}
    </span>
  )
}

// Rank movement indicator (▲/▼/–). `delta` is positive when the entry climbed.
export function RankDelta({ delta }) {
  if (delta == null || delta === 0) {
    return (
      <span className="inline-flex items-center font-mono text-[10px] font-bold text-muted-foreground">
        <Minus className="size-3" />
      </span>
    )
  }
  const up = delta > 0
  return (
    <span
      className={`inline-flex items-center font-mono text-[10px] font-bold tabular-nums ${up ? 'text-success' : 'text-ae'}`}
    >
      {up ? <ChevronUp className="size-3" /> : <ChevronDown className="size-3" />}
      {Math.abs(delta)}
    </span>
  )
}
