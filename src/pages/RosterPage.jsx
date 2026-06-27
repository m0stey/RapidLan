import { useState } from 'react'
import { PLAYERS, CLANS } from '../config'
import { useGames } from '../contexts/GamesContext'
import { useScoring } from '../contexts/SettingsContext'

const GAME_TYPES = ['shooter', 'sport', 'racing', 'party']
const TYPE_LABELS = { shooter: 'Shooter', sport: 'Sport', racing: 'Racing', party: 'Party' }
const TYPE_ICONS  = { shooter: '🎯', sport: '⚽', racing: '🏎️', party: '🎉' }

const EMOJI_OPTIONS = ['🎯','🦸','🚗','🏎️','⛳','🎨','🎉','🏆','⚔️','🎲','🃏','🔫','💣','🛡️','🧪','🏹','🎮','👾','🌐','⚡']

function AddGameForm({ onAdd, existingNames }) {
  const [name, setName]     = useState('')
  const [type, setType]     = useState('shooter')
  const [icon, setIcon]     = useState('🎮')
  const [open, setOpen]     = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError]   = useState(null)

  const duplicate = existingNames.includes(name.trim())

  async function submit(e) {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed || duplicate || saving) return
    setSaving(true)
    setError(null)
    try {
      await onAdd({ name: trimmed, type, icon })
      setName(''); setIcon('🎮'); setOpen(false)
    } catch (err) {
      setError(err?.message ?? 'Firestore-Fehler')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={submit} className="bg-card border border-border rounded-xl p-5 space-y-4">
      <div className="text-xs font-gaming text-zinc-500 uppercase tracking-widest">Spiel hinzufügen</div>

      <div className="flex gap-3">
        {/* Emoji picker */}
        <div className="relative">
          <button type="button" onClick={() => setOpen(o => !o)}
            className="w-12 h-12 rounded-xl border border-border bg-surface text-2xl flex items-center justify-center hover:border-zinc-500 transition-colors">
            {icon}
          </button>
          {open && (
            <div className="absolute left-0 top-full mt-2 z-10 w-max grid grid-cols-5 gap-3 bg-zinc-900 border border-border rounded-xl p-3 shadow-xl">
              {EMOJI_OPTIONS.map(e => (
                <button key={e} type="button" onClick={() => { setIcon(e); setOpen(false) }}
                  className="w-11 h-11 text-2xl hover:bg-zinc-700 rounded-lg flex items-center justify-center transition-colors">
                  {e}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Name */}
        <input
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="Spielname…"
          maxLength={40}
          className="flex-1 bg-surface border border-border rounded-xl px-4 py-2 text-white text-sm placeholder-zinc-600 focus:outline-none focus:border-sky-400 transition-colors"
        />
      </div>

      {/* Type */}
      <div className="grid grid-cols-4 gap-2">
        {GAME_TYPES.map(t => (
          <button key={t} type="button" onClick={() => setType(t)}
            className={`rounded-lg border transition-colors py-3 flex flex-col items-center gap-2
              ${type === t
                ? 'border-sky-400 bg-sky-400/10'
                : 'border-border bg-surface hover:border-zinc-500'}`}>
            <span className="text-3xl leading-none block">{TYPE_ICONS[t]}</span>
            <span className={`text-xs font-gaming tracking-wide ${type === t ? 'text-sky-300' : 'text-zinc-500'}`}>{TYPE_LABELS[t]}</span>
          </button>
        ))}
      </div>

      {duplicate && <div className="text-red-400 text-xs">Ein Spiel mit diesem Namen existiert bereits.</div>}
      {error     && <div className="text-red-400 text-xs">{error}</div>}

      <button type="submit" disabled={!name.trim() || duplicate || saving}
        className="w-full py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-gaming tracking-wider transition-colors">
        {saving ? 'Wird gespeichert…' : '+ Hinzufügen'}
      </button>
    </form>
  )
}

export default function RosterPage() {
  const { scoring } = useScoring()
  const { bracket, ffa, ffaDefault } = scoring
  const { games, addGame, removeGame } = useGames()
  const [confirmDelete, setConfirmDelete] = useState(null)

  async function handleRemove(name) {
    await removeGame(name)
    setConfirmDelete(null)
  }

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

      {/* Games management */}
      <div>
        <h2 className="font-gaming text-xs tracking-widest text-zinc-500 uppercase mb-4">Spiele</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
          {games.map(g => (
            <div key={g.name} className="bg-card border border-border rounded-lg px-4 py-3 flex items-center gap-3 group">
              <span className="text-2xl leading-none shrink-0">{g.icon}</span>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-zinc-200 text-sm truncate">{g.name}</div>
                <div className="text-xs text-zinc-600 mt-0.5 capitalize">{g.type}</div>
              </div>
              {confirmDelete === g.name ? (
                <div className="flex gap-1 shrink-0">
                  <button onClick={() => handleRemove(g.name)}
                    className="text-xs text-red-400 hover:text-red-300 font-gaming px-1.5 py-0.5 rounded border border-red-800 hover:border-red-600 transition-colors">
                    Ja
                  </button>
                  <button onClick={() => setConfirmDelete(null)}
                    className="text-xs text-zinc-500 hover:text-zinc-300 font-gaming px-1.5 py-0.5 rounded border border-border transition-colors">
                    Nein
                  </button>
                </div>
              ) : (
                <button onClick={() => setConfirmDelete(g.name)}
                  className="opacity-0 group-hover:opacity-100 text-zinc-600 hover:text-red-400 transition-all shrink-0"
                  title="Spiel entfernen">
                  ✕
                </button>
              )}
            </div>
          ))}
        </div>
        <AddGameForm onAdd={addGame} existingNames={games.map(g => g.name)} />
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
