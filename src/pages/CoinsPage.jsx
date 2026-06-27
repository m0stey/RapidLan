import { useState } from 'react'
import { setDoc, doc } from 'firebase/firestore'
import { db } from '../firebase'
import { useTournaments } from '../hooks/useFirestore'
import { useCoins } from '../hooks/useCoins'
import { PLAYERS, CLANS } from '../config'

export default function CoinsPage() {
  const { tournaments } = useTournaments()
  const { balances, bets, settleBets, getBalance, giveCoinsTo } = useCoins()

  const [adminPlayer, setAdminPlayer] = useState(PLAYERS[0].id)
  const [adminAmount, setAdminAmount] = useState(10)
  const [adminMsg, setAdminMsg]       = useState(null)
  const [settling, setSettling]       = useState(null)

  const sorted = [...PLAYERS].sort((a, b) => getBalance(b.id) - getBalance(a.id))
  const topId  = sorted[0]?.id

  const openBets = bets.filter(b => b.status === 'open')

  const tournamentsWithOpenBets = tournaments.filter(t =>
    t.status === 'done' && openBets.some(b => b.tournamentId === t.id)
  )

  async function giveCoins() {
    if (!adminAmount || adminAmount <= 0) return
    await giveCoinsTo(adminPlayer, Number(adminAmount))
    setAdminMsg(`+${adminAmount} Coins an ${adminPlayer} vergeben.`)
    setTimeout(() => setAdminMsg(null), 3000)
  }

  async function resetAll() {
    const data = Object.fromEntries(PLAYERS.map(p => [p.id, 100]))
    await setDoc(doc(db, 'settings', 'coins'), data)
    setAdminMsg('Alle Guthaben auf 100 zurückgesetzt.')
    setTimeout(() => setAdminMsg(null), 3000)
  }

  function getTournamentName(id) {
    const t = tournaments.find(t => t.id === id)
    return t ? t.gameName : id
  }

  function getSideName(side) {
    if (side === 'KKK') return '🔵 KKK'
    if (side === 'AE')  return '🟠 AE'
    return side
  }

  return (
    <div className="space-y-8">
      <h1 className="font-display text-2xl font-black text-foreground tracking-widest">VELEN-COINS</h1>

      {/* Leaderboard */}
      <section className="bg-card border border-border rounded-xl p-6 space-y-4">
        <h2 className="font-display text-sm font-black text-secondary uppercase tracking-widest">Rangliste</h2>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-xs font-display text-muted-foreground uppercase tracking-widest text-left">
              <th className="pb-3 w-10">#</th>
              <th className="pb-3">Spieler</th>
              <th className="pb-3">Clan</th>
              <th className="pb-3 text-right">Coins</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {sorted.map((p, i) => {
              const clan    = CLANS[p.clan]
              const balance = getBalance(p.id)
              const isTop   = p.id === topId
              return (
                <tr key={p.id} className={`transition-colors ${isTop ? 'bg-primary/5' : ''}`}>
                  <td className="py-3 text-muted-foreground font-mono">{i + 1}</td>
                  <td className="py-3 font-semibold text-foreground flex items-center gap-2">
                    {isTop && <span title="Reichster Spieler">👑</span>}
                    {p.name}
                  </td>
                  <td className="py-3">
                    <span className="text-xs font-display tracking-widest" style={{ color: clan.color }}>
                      {clan.tag}
                    </span>
                  </td>
                  <td className="py-3 text-right font-mono font-bold text-primary">
                    {balance} 💰
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </section>

      {/* Active bets */}
      <section className="bg-card border border-border rounded-xl p-6 space-y-4">
        <h2 className="font-display text-sm font-black text-secondary uppercase tracking-widest">Offene Wetten</h2>
        {openBets.length === 0 ? (
          <p className="text-muted-foreground text-sm">Keine offenen Wetten.</p>
        ) : (
          <div className="space-y-2">
            {openBets.map(bet => (
              <div key={bet.id} className="flex items-center justify-between bg-surface border border-border rounded-lg px-4 py-3">
                <div className="flex items-center gap-4 text-sm">
                  <span className="font-semibold text-foreground">{bet.playerId}</span>
                  <span className="text-muted-foreground">→</span>
                  <span className="text-secondary">{getTournamentName(bet.tournamentId)}</span>
                  <span className="text-muted-foreground">auf</span>
                  <span className="font-semibold text-foreground">{getSideName(bet.side)}</span>
                </div>
                <span className="font-mono font-bold text-primary">{bet.amount} 💰</span>
              </div>
            ))}
          </div>
        )}

        {tournamentsWithOpenBets.length > 0 && (
          <div className="space-y-2 pt-2 border-t border-border">
            <p className="text-xs font-display text-muted-foreground uppercase tracking-widest">Abrechnung fälliger Wetten</p>
            {tournamentsWithOpenBets.map(t => (
              <div key={t.id} className="flex items-center justify-between bg-surface border border-primary/30 rounded-lg px-4 py-3">
                <span className="text-sm text-foreground">{t.gameName}</span>
                <button
                  disabled={settling === t.id}
                  onClick={async () => {
                    if (settling) return
                    setSettling(t.id)
                    try { await settleBets(t) } finally { setSettling(null) }
                  }}
                  className="px-4 py-1.5 bg-primary/20 border border-primary/40 hover:bg-primary/30 disabled:opacity-40 text-primary font-display text-xs tracking-widest rounded transition-colors"
                >
                  {settling === t.id ? 'Wird abgerechnet…' : 'Wetten abrechnen'}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Admin */}
      <section className="bg-card border border-border rounded-xl p-6 space-y-4">
        <h2 className="font-display text-sm font-black text-secondary uppercase tracking-widest">Coins vergeben (Admin)</h2>
        <div className="flex items-end gap-3 flex-wrap">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-display text-muted-foreground uppercase tracking-widest">Spieler</label>
            <select
              value={adminPlayer}
              onChange={e => setAdminPlayer(e.target.value)}
              className="bg-surface border border-border text-foreground rounded-lg px-3 py-2 text-sm"
            >
              {PLAYERS.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-display text-muted-foreground uppercase tracking-widest">Betrag</label>
            <input
              type="number"
              min="1"
              value={adminAmount}
              onChange={e => setAdminAmount(Number(e.target.value))}
              className="bg-surface border border-border text-foreground rounded-lg px-3 py-2 text-sm w-24"
            />
          </div>
          <button
            onClick={giveCoins}
            className="px-4 py-2 bg-kkk/20 border border-kkk/40 hover:bg-kkk/30 text-kkk font-display text-xs tracking-widest rounded-lg transition-colors"
          >
            Coins geben
          </button>
          <button
            onClick={resetAll}
            className="px-4 py-2 bg-danger/10 border border-danger/30 hover:bg-danger/20 text-danger font-display text-xs tracking-widest rounded-lg transition-colors"
          >
            Reset alle auf 100
          </button>
        </div>
        {adminMsg && (
          <p className="text-success text-sm">{adminMsg}</p>
        )}
      </section>
    </div>
  )
}
