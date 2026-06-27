import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useTournaments } from '../hooks/useFirestore'
import BracketView from '../components/BracketView'
import FFAEditor from '../components/FFAEditor'
import { PLAYERS, FORMATS, CLANS } from '../config'
import { useGames } from '../contexts/GamesContext'
import { getChampion } from '../engine/bracket'

function CreateForm({ onCreate, games }) {
  const [gameName, setGameName] = useState(games[0]?.name ?? '')
  const [format, setFormat]     = useState('1v1')
  const [selected, setSelected] = useState(PLAYERS.map(p => p.id))
  const [saving, setSaving]     = useState(false)
  const [error, setError]       = useState(null)

  function toggle(id) {
    setSelected(s => s.includes(id) ? s.filter(n => n !== id) : [...s, id])
  }

  async function submit(e) {
    e.preventDefault()
    if (selected.length < 2 || saving) return
    setSaving(true)
    setError(null)
    try {
      const participants = PLAYERS.filter(p => selected.includes(p.id))
        .map(p => ({ id: p.id, name: p.name, clan: p.clan }))
      await onCreate(gameName, format, participants)
    } catch (err) {
      setError(err?.message ?? 'Firestore-Fehler — prüfe die Browser-Konsole.')
      setSaving(false)
    }
  }

  return (
    <form onSubmit={submit} className="space-y-6 max-w-2xl">
      {/* Game */}
      <div>
        <label className="block text-xs font-gaming text-zinc-500 uppercase tracking-widest mb-3">Spiel</label>
        <div className="grid grid-cols-2 gap-2">
          {games.map(g => (
            <button key={g.name} type="button" onClick={() => setGameName(g.name)}
              className={`px-4 py-3 rounded-lg border text-left flex items-center gap-3 transition-colors
                ${gameName === g.name
                  ? 'border-sky-400 bg-sky-400/10 text-white'
                  : 'border-border bg-surface text-zinc-400 hover:border-zinc-500 hover:text-zinc-200'}`}>
              <span className="text-xl">{g.icon}</span>
              <span className="text-sm font-semibold">{g.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Format */}
      <div>
        <label className="block text-xs font-gaming text-zinc-500 uppercase tracking-widest mb-3">Format</label>
        <div className="flex gap-3">
          {FORMATS.map(f => (
            <button key={f.id} type="button" onClick={() => setFormat(f.id)}
              className={`flex-1 px-4 py-3 rounded-lg border text-left transition-colors
                ${format === f.id
                  ? 'border-sky-400 bg-sky-400/10 text-white'
                  : 'border-border bg-surface text-zinc-400 hover:border-zinc-500'}`}>
              <div className="font-semibold text-sm">{f.label}</div>
              <div className="text-xs text-zinc-500 mt-1">{f.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Players */}
      <div>
        <label className="block text-xs font-gaming text-zinc-500 uppercase tracking-widest mb-3">
          Spieler ({selected.length} ausgewählt)
        </label>
        {['KKK', 'AE'].map(clanTag => {
          const clanPlayers = PLAYERS.filter(p => p.clan === clanTag)
          const clan = CLANS[clanTag]
          return (
            <div key={clanTag} className="mb-4">
              <div className="text-xs font-gaming mb-2 flex items-center gap-2" style={{ color: clan.color }}>
                <span className="w-2 h-2 rounded-sm" style={{ background: clan.color }} />
                {clan.tag}
              </div>
              <div className="flex flex-wrap gap-2">
                {clanPlayers.map(p => {
                  const on = selected.includes(p.id)
                  return (
                    <button key={p.id} type="button" onClick={() => toggle(p.id)}
                      className={`px-3 py-2 rounded-lg border text-sm font-semibold transition-colors
                        ${on ? 'text-white' : 'border-border bg-surface text-zinc-600 hover:border-zinc-500 hover:text-zinc-300'}`}
                      style={on ? { borderColor: clan.color, background: `${clan.color}20`, color: clan.color } : {}}
                    >
                      {p.name}
                    </button>
                  )
                })}
              </div>
            </div>
          )
        })}
        <div className="flex gap-2 mt-1">
          <button type="button" onClick={() => setSelected(PLAYERS.map(p => p.id))}
            className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors">Alle</button>
          <span className="text-zinc-700">·</span>
          <button type="button" onClick={() => setSelected([])}
            className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors">Keine</button>
        </div>
      </div>

      {error && (
        <div className="text-red-400 text-sm bg-red-400/10 border border-red-400/30 rounded-lg px-4 py-3">
          {error}
        </div>
      )}

      <button type="submit" disabled={selected.length < 2 || saving}
        className="px-8 py-3 bg-sky-500 hover:bg-sky-400 disabled:bg-zinc-800 disabled:text-zinc-600 text-white font-gaming tracking-widest rounded-lg transition-colors text-sm">
        {saving ? 'WIRD ERSTELLT…' : 'TURNIER STARTEN'}
      </button>
    </form>
  )
}

function SalzBarometer({ tournament, onVote }) {
  const votes = tournament.saltyVotes ?? 0
  const chilis = Math.min(votes, 5)
  return (
    <div className="flex items-center gap-3 bg-surface border border-border rounded-lg px-4 py-3">
      <div className="flex-1">
        <div className="text-xs text-zinc-600 font-gaming tracking-widest uppercase mb-1">Salz-Barometer</div>
        <div className="text-xl" title={`${votes} Stimmen`}>
          {'🌶️'.repeat(chilis)}{'⬜'.repeat(5 - chilis)}
        </div>
      </div>
      <div className="text-right">
        <div className="text-zinc-600 text-xs mb-1">{votes} {votes === 1 ? 'Stimme' : 'Stimmen'}</div>
        <button
          onClick={onVote}
          className="px-3 py-1.5 bg-red-500/10 border border-red-500/30 hover:bg-red-500/20 text-red-400 font-gaming text-xs tracking-widest rounded transition-colors"
        >
          🌶️ SALZIG
        </button>
      </div>
    </div>
  )
}

function TournamentDetail({ tournament, recordToggle, updateFFARanking, finishTournament, voteSalz, games }) {
  const game = games.find(g => g.name === tournament.gameName) ?? null
  const champion = tournament.format === 'ffa'
    ? tournament.ranking?.[0]
    : getChampion(tournament.bracket)
  const champName = tournament.participants.find(p => p.id === champion)?.name ?? champion

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-gaming text-2xl font-black text-white tracking-widest flex items-center gap-3">
            <span className="text-3xl">{game?.icon ?? '🎮'}</span>
            {tournament.gameName}
          </h1>
          <div className="text-xs text-zinc-600 mt-1 tracking-wider">
            {tournament.participants.length} Spieler · {tournament.format === 'ffa' ? 'Jeder gegen jeden' : 'Single Elimination'}
            {tournament.status === 'done' && <span className="ml-2 text-zinc-700">· Abgeschlossen</span>}
          </div>
        </div>
        <Link to="/tournament" className="text-sm text-zinc-600 hover:text-zinc-300 transition-colors">← Alle</Link>
      </div>

      {tournament.format === 'ffa' ? (
        <div className="space-y-4">
          {tournament.status === 'done' && champName && (
            <div className="border border-yellow-500/30 bg-yellow-500/5 rounded-xl p-5 flex items-center gap-4">
              <span className="text-2xl">👑</span>
              <div>
                <div className="text-yellow-400 font-gaming text-xl font-black tracking-widest">CHAMPION: {champName}</div>
              </div>
            </div>
          )}
          <FFAEditor
            tournament={tournament}
            onUpdateRanking={ranking => updateFFARanking(tournament.id, ranking)}
          />
          {tournament.status === 'active' && champion && (
            <button onClick={() => finishTournament(tournament)}
              className="px-5 py-2.5 bg-yellow-500/20 border border-yellow-500/40 hover:bg-yellow-500/30 text-yellow-400 font-gaming text-xs tracking-widest rounded-lg transition-colors">
              ✓ TURNIER ABSCHLIESSEN
            </button>
          )}
        </div>
      ) : (
        <BracketView
          tournament={tournament}
          onToggle={(rIdx, mIdx, pid) => recordToggle(tournament, rIdx, mIdx, pid)}
          onFinish={() => finishTournament(tournament)}
        />
      )}

      {/* Salz-Barometer — always visible */}
      <SalzBarometer tournament={tournament} onVote={() => voteSalz(tournament.id)} />
    </div>
  )
}

export default function TournamentPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { tournaments, loading, createTournament, recordToggle, updateFFARanking, finishTournament, voteSalz } = useTournaments()
  const { games } = useGames()
  const [showCreate, setShowCreate] = useState(false)

  const tournament = id ? tournaments.find(t => t.id === id) : null

  async function handleCreate(gameName, format, participants) {
    const ref = await createTournament(gameName, format, participants)
    navigate(`/tournament/${ref.id}`)
  }

  if (loading) return <div className="text-zinc-600 text-sm">Verbinde mit Firebase…</div>

  if (id && !tournament) return (
    <div className="text-zinc-600 text-sm">
      Turnier nicht gefunden. <Link to="/tournament" className="text-sky-400 hover:underline">Zurück</Link>
    </div>
  )

  if (tournament) {
    return (
      <TournamentDetail
        tournament={tournament}
        recordToggle={recordToggle}
        updateFFARanking={updateFFARanking}
        finishTournament={finishTournament}
        voteSalz={voteSalz}
        games={games}
      />
    )
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="font-gaming text-2xl font-black text-white tracking-widest">TURNIERE</h1>
        <button onClick={() => setShowCreate(v => !v)}
          className="px-4 py-2 border font-gaming text-xs tracking-widest rounded-lg transition-colors border-sky-400/40 text-sky-400 hover:bg-sky-400/10">
          {showCreate ? '✕ ABBRECHEN' : '+ NEUES TURNIER'}
        </button>
      </div>

      {showCreate && (
        <div className="bg-card border border-border rounded-xl p-6">
          <CreateForm onCreate={handleCreate} games={games} />
        </div>
      )}

      {tournaments.length === 0 && !showCreate ? (
        <div className="text-zinc-600 text-sm">Noch keine Turniere.</div>
      ) : (
        <div className="space-y-2">
          {tournaments.map(t => {
            const game = games.find(g => g.name === t.gameName) ?? null
            return (
              <button key={t.id} onClick={() => navigate(`/tournament/${t.id}`)}
                className="w-full flex items-center justify-between bg-surface border border-border rounded-lg px-5 py-4 hover:border-zinc-500 transition-colors text-left group">
                <div className="flex items-center gap-4">
                  <span className="text-2xl">{game?.icon ?? '🎮'}</span>
                  <div>
                    <div className="font-semibold text-white">{t.gameName}</div>
                    <div className="text-xs text-zinc-600 mt-0.5">{t.participants.length} Spieler · {t.format === 'ffa' ? 'FFA' : 'Bracket'}</div>
                  </div>
                </div>
                <div className="flex items-center gap-5">
                  {t.champion && <span className="text-yellow-400 text-sm">👑 {t.champion}</span>}
                  <span className={`text-xs font-gaming tracking-widest ${t.status === 'active' ? 'text-green-400' : 'text-zinc-700'}`}>
                    {t.status === 'active' ? 'AKTIV' : 'FERTIG'}
                  </span>
                </div>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
