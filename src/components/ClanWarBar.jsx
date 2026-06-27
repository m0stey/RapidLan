import { useState } from 'react'
import { Swords, ChevronDown } from 'lucide-react'
import { CLANS } from '../config'
import { GameIcon } from '../lib/gameIcon'
import { useCountUp } from '../lib/useCountUp'

function Score({ value, color }) {
  const v = useCountUp(value)
  return (
    <div className="font-display text-5xl font-black leading-none tabular-nums sm:text-6xl" style={{ color }}>
      {v}
    </div>
  )
}

export default function ClanWarBar({ kkkScore, aeScore, gameStats }) {
  const total  = kkkScore + aeScore
  const kkkPct = total === 0 ? 50 : Math.round((kkkScore / total) * 100)
  const aePct  = 100 - kkkPct

  const leader = kkkScore === aeScore ? null : kkkScore > aeScore ? CLANS.KKK : CLANS.AE

  const [showGames, setShowGames] = useState(false)
  const hasGameStats = gameStats && Object.keys(gameStats).length > 0

  return (
    <div className="relative overflow-hidden rounded-sm border border-border bg-card">
      <div className="flex items-center justify-center gap-2 border-b border-border py-2 font-mono text-[10px] font-bold uppercase tracking-[0.4em] text-muted-foreground">
        <Swords className="size-3.5" /> Clan War · S26
      </div>

      <div className="p-6">
        <div className="flex items-end justify-between gap-4">
          <div className="min-w-0">
            <Score value={kkkScore} color={CLANS.KKK.color} />
            <div className="mt-1.5 truncate text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
              Kuhl Kids Klub
            </div>
          </div>

          <div className="shrink-0 pb-3 font-display text-2xl text-muted-foreground/50">VS</div>

          <div className="min-w-0 text-right">
            <Score value={aeScore} color={CLANS.AE.color} />
            <div className="mt-1.5 truncate text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
              Alpha Erpel
            </div>
          </div>
        </div>

        <div className="mt-5 flex h-2.5 overflow-hidden rounded-full bg-surface-2">
          <div className="transition-all duration-700 ease-out" style={{ width: `${kkkPct}%`, background: CLANS.KKK.color }} />
          <div className="transition-all duration-700 ease-out" style={{ width: `${aePct}%`, background: CLANS.AE.color }} />
        </div>

        <div className="mt-3 flex items-center justify-between">
          <div className="text-xs text-muted-foreground">
            {total === 0
              ? 'Noch keine Saisonpunkte — startet euer erstes Turnier.'
              : leader
                ? <span>Führung: <span className="font-semibold" style={{ color: leader.color }}>{leader.name}</span></span>
                : 'Gleichstand — es bleibt spannend.'}
          </div>
          {hasGameStats && (
            <button
              onClick={() => setShowGames(v => !v)}
              className="flex items-center gap-1 font-mono text-[11px] font-bold uppercase tracking-widest text-muted-foreground transition-colors hover:text-foreground"
            >
              Spiele
              <ChevronDown className={`size-3.5 transition-transform ${showGames ? 'rotate-180' : ''}`} />
            </button>
          )}
        </div>

        {showGames && hasGameStats && (
          <div className="mt-5 space-y-2.5 border-t border-border pt-5">
            {Object.entries(gameStats).map(([game, { KKK, AE }]) => {
              const gTotal = KKK + AE
              const kPct   = gTotal === 0 ? 50 : Math.round((KKK / gTotal) * 100)
              return (
                <div key={game} className="flex items-center gap-3 text-xs">
                  <GameIcon game={game} className="size-4 shrink-0 text-muted-foreground" />
                  <span className="w-28 truncate text-muted-foreground">{game}</span>
                  <span className="w-4 text-right font-mono font-bold" style={{ color: CLANS.KKK.color }}>{KKK}</span>
                  <div className="flex h-2 flex-1 overflow-hidden rounded-full bg-surface-2">
                    <div style={{ width: `${kPct}%`, background: CLANS.KKK.color }} />
                    <div style={{ width: `${100 - kPct}%`, background: CLANS.AE.color }} />
                  </div>
                  <span className="w-4 text-left font-mono font-bold" style={{ color: CLANS.AE.color }}>{AE}</span>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
