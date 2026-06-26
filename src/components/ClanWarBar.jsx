import { CLANS } from '../config'

export default function ClanWarBar({ kkkScore, aeScore }) {
  const total  = kkkScore + aeScore
  const kkkPct = total === 0 ? 50 : Math.round((kkkScore / total) * 100)
  const aePct  = 100 - kkkPct

  const leader = kkkScore === aeScore ? null : kkkScore > aeScore ? CLANS.KKK : CLANS.AE

  return (
    <div className="bg-card border border-border rounded-xl p-6">
      <div className="flex justify-between items-end mb-5">
        <div>
          <div className="font-gaming text-4xl font-black" style={{ color: CLANS.KKK.color }}>
            {kkkScore}
          </div>
          <div className="text-zinc-500 text-xs tracking-widest mt-1 uppercase">Kuhl Kids Klub</div>
        </div>
        <div className="text-zinc-600 font-gaming text-sm tracking-widest pb-1">⚔ CLAN WAR</div>
        <div className="text-right">
          <div className="font-gaming text-4xl font-black" style={{ color: CLANS.AE.color }}>
            {aeScore}
          </div>
          <div className="text-zinc-500 text-xs tracking-widest mt-1 uppercase">Alpha Erpel</div>
        </div>
      </div>

      <div className="flex h-3 rounded-full overflow-hidden bg-surface">
        <div className="transition-all duration-700 ease-out" style={{ width: `${kkkPct}%`, background: CLANS.KKK.color }} />
        <div className="transition-all duration-700 ease-out" style={{ width: `${aePct}%`, background: CLANS.AE.color }} />
      </div>

      <div className="mt-3 text-center text-xs text-zinc-500">
        {total === 0
          ? 'Noch keine Saisonpunkte — startet euer erstes Turnier.'
          : leader
            ? <span>Führung: <span className="font-semibold" style={{ color: leader.color }}>{leader.name}</span></span>
            : 'Gleichstand — es bleibt spannend.'}
      </div>
    </div>
  )
}
