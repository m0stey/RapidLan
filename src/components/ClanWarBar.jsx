import { useState } from 'react'
import { CLANS } from '../config'

export default function ClanWarBar({ kkkScore, aeScore, gameStats }) {
  const total  = kkkScore + aeScore
  const kkkPct = total === 0 ? 50 : Math.round((kkkScore / total) * 100)
  const aePct  = 100 - kkkPct

  const leader = kkkScore === aeScore ? null : kkkScore > aeScore ? CLANS.KKK : CLANS.AE

  const [showGames, setShowGames] = useState(false)
  const hasGameStats = gameStats && Object.keys(gameStats).length > 0

  return (
    <div className="bg-card border border-border rounded-xl p-6">
      <div className="flex justify-between items-end mb-5">
        <div>
          <div className="font-display text-4xl font-black" style={{ color: CLANS.KKK.color }}>
            {kkkScore}
          </div>
          <div className="text-muted-foreground text-xs tracking-widest mt-1 uppercase">Kuhl Kids Klub</div>
        </div>
        <div className="text-muted-foreground font-display text-sm tracking-widest pb-1">⚔ CLAN WAR</div>
        <div className="text-right">
          <div className="font-display text-4xl font-black" style={{ color: CLANS.AE.color }}>
            {aeScore}
          </div>
          <div className="text-muted-foreground text-xs tracking-widest mt-1 uppercase">Alpha Erpel</div>
        </div>
      </div>

      <div className="flex h-3 rounded-full overflow-hidden bg-surface">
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
            className="text-xs text-muted-foreground hover:text-secondary transition-colors font-display tracking-wider">
            {showGames ? '▲ Ausblenden' : '▼ Spielübersicht'}
          </button>
        )}
      </div>

      {showGames && hasGameStats && (
        <div className="mt-5 pt-5 border-t border-border space-y-2">
          {Object.entries(gameStats).map(([game, { icon, KKK, AE }]) => {
            const gTotal = KKK + AE
            const kPct   = gTotal === 0 ? 50 : Math.round((KKK / gTotal) * 100)
            return (
              <div key={game} className="flex items-center gap-3 text-xs">
                <span className="text-base w-5 text-center">{icon}</span>
                <span className="text-muted-foreground w-32 truncate">{game}</span>
                <span className="font-display font-bold w-4 text-right" style={{ color: CLANS.KKK.color }}>{KKK}</span>
                <div className="flex-1 h-2 rounded-full overflow-hidden bg-surface flex">
                  <div style={{ width: `${kPct}%`, background: CLANS.KKK.color }} />
                  <div style={{ width: `${100 - kPct}%`, background: CLANS.AE.color }} />
                </div>
                <span className="font-display font-bold w-4 text-left" style={{ color: CLANS.AE.color }}>{AE}</span>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
