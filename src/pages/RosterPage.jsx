import { PLAYERS, GAMES, CLANS } from '../config'
import { useScoring } from '../contexts/SettingsContext'

export default function RosterPage() {
  const { scoring } = useScoring()
  const { bracket, ffa, ffaDefault } = scoring

  return (
    <div className="space-y-8">
      <h1 className="font-gaming text-2xl font-black text-white tracking-widest">ROSTER</h1>

      {/* Clans */}
      <div className="grid grid-cols-2 gap-6">
        {Object.values(CLANS).map(clan => {
          const clanPlayers = PLAYERS.filter(p => p.clan === clan.tag)
          return (
            <div key={clan.tag} className="bg-card border rounded-xl p-5" style={{ borderColor: `${clan.color}30` }}>
              <div className="flex items-center gap-3 mb-4">
                <span className="w-3 h-3 rounded" style={{ background: clan.color }} />
                <div>
                  <div className="font-gaming font-bold tracking-wider" style={{ color: clan.color }}>{clan.tag}</div>
                  <div className="text-xs text-zinc-500">{clan.name}</div>
                </div>
                <span className="ml-auto text-xs text-zinc-600 font-gaming">{clanPlayers.length} Spieler</span>
              </div>
              <div className="space-y-2">
                {clanPlayers.map(p => (
                  <div key={p.id} className="flex items-center gap-3 px-3 py-2 bg-surface rounded-lg border border-border">
                    <span className="w-1.5 h-1.5 rounded-sm" style={{ background: clan.color }} />
                    <span className="font-semibold text-zinc-200">{p.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>

      {/* Games */}
      <div>
        <h2 className="font-gaming text-xs tracking-widest text-zinc-500 uppercase mb-4">Spiele</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {GAMES.map(g => (
            <div key={g.name} className="bg-card border border-border rounded-lg px-4 py-3 flex items-center gap-3">
              <span className="text-xl">{g.icon}</span>
              <div>
                <div className="font-semibold text-zinc-200 text-sm">{g.name}</div>
                <div className="text-xs text-zinc-600 mt-0.5 capitalize">{g.type}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Points system */}
      <div>
        <h2 className="font-gaming text-xs tracking-widest text-zinc-500 uppercase mb-4">Punktesystem</h2>
        <div className="grid grid-cols-2 gap-4 max-w-md">
          <div className="bg-card border border-border rounded-lg p-4">
            <div className="text-xs text-zinc-500 font-gaming uppercase tracking-wider mb-3">Bracket</div>
            <div className="space-y-1.5 text-sm">
              {[['Champion', bracket.champion], ['Finale', bracket.finalist], ['Halbfinale', bracket.semifinal], ['Teilnahme', bracket.participant]].map(([label, pts]) => (
                <div key={label} className="flex justify-between">
                  <span className="text-zinc-400">{label}</span>
                  <span className="font-gaming text-yellow-400 font-bold">{pts}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-card border border-border rounded-lg p-4">
            <div className="text-xs text-zinc-500 font-gaming uppercase tracking-wider mb-3">FFA</div>
            <div className="space-y-1.5 text-sm">
              {ffa.map((pts, i) => (
                <div key={i} className="flex justify-between">
                  <span className="text-zinc-400">Platz {i + 1}</span>
                  <span className="font-gaming text-yellow-400 font-bold">{pts}</span>
                </div>
              ))}
              <div className="flex justify-between">
                <span className="text-zinc-400">Platz {ffa.length + 1}+</span>
                <span className="font-gaming text-yellow-400 font-bold">{ffaDefault}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
