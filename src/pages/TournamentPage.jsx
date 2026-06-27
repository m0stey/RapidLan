import { useState, useEffect, useMemo } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useTournaments } from '../hooks/useFirestore'
import BracketView from '../components/BracketView'
import FFAEditor from '../components/FFAEditor'
import MvpVoting from '../components/MvpVoting'
import ChatBox from '../components/ChatBox'
import { PLAYERS, FORMATS, CLANS, isTeamFormat, getTeamSize } from '../config'
import { useGames } from '../contexts/GamesContext'
import { useScoring } from '../contexts/SettingsContext'
import { getChampion } from '../engine/bracket'
import { deriveStats, deriveAngstgegner } from '../engine/stats'
import { useCoins } from '../hooks/useCoins'

// ── Team builder ─────────────────────────────────────────────────────────────

function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function buildTeams(playerIds, size) {
  const numTeams = Math.floor(playerIds.length / size)
  if (numTeams < 2) return []
  return Array.from({ length: numTeams }, (_, i) =>
    playerIds.slice(i * size, (i + 1) * size)
  )
}

function TeamBuilder({ selected, teamSize, teams, onChange }) {
  function cyclePlayer(pid) {
    const fromIdx = teams.findIndex(t => t.includes(pid))
    if (fromIdx === -1) return
    const toIdx = (fromIdx + 1) % teams.length
    const next = teams.map((t, i) => {
      if (i === fromIdx) return t.filter(p => p !== pid)
      if (i === toIdx)   return [...t, pid]
      return t
    })
    onChange(next)
  }

  const remainder = selected.length % teamSize

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-xs font-display text-muted-foreground uppercase tracking-widest">
          Team-Zuteilung ({teams.length} Teams)
        </label>
        <button
          type="button"
          onClick={() => onChange(buildTeams(shuffle(selected), teamSize))}
          className="text-xs text-muted-foreground hover:text-foreground transition-colors px-2 py-1 border border-border rounded"
        >
          Zufällig mischen
        </button>
      </div>

      {remainder > 0 && (
        <div className="text-xs text-primary/80 bg-amber-400/10 border border-amber-400/20 rounded px-3 py-2">
          {selected.length} Spieler sind nicht durch {teamSize} teilbar —{' '}
          {remainder} Spieler{remainder > 1 ? ' werden' : ' wird'} ignoriert.
        </div>
      )}

      <div
        className="grid gap-3"
        style={{ gridTemplateColumns: `repeat(${Math.min(teams.length, 4)}, 1fr)` }}
      >
        {teams.map((members, teamIdx) => (
          <div key={teamIdx} className="bg-surface border border-border rounded-lg p-3">
            <div className="text-xs font-display text-muted-foreground mb-2 tracking-widest">
              TEAM {teamIdx + 1}
            </div>
            <div className="flex flex-wrap gap-1">
              {members.map(pid => {
                const p = PLAYERS.find(pl => pl.id === pid)
                const color = CLANS[p?.clan]?.color ?? '#71717a'
                return (
                  <button
                    key={pid}
                    type="button"
                    title="Klicken: ins nächste Team verschieben"
                    onClick={() => cyclePlayer(pid)}
                    className="px-2 py-1 rounded text-xs font-semibold transition-opacity hover:opacity-70"
                    style={{ background: `${color}20`, color, border: `1px solid ${color}40` }}
                  >
                    {p?.name ?? pid}
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── CreateForm ────────────────────────────────────────────────────────────────

function CreateForm({ onCreate, games }) {
  const [gameName, setGameName] = useState(games[0]?.name ?? '')
  const [format, setFormat]     = useState('1v1')
  const [selected, setSelected] = useState(PLAYERS.map(p => p.id))
  const [teams, setTeams]       = useState([])
  const [saving, setSaving]     = useState(false)
  const [error, setError]       = useState(null)

  const fmtIsTeam = isTeamFormat(format)
  const tSize     = getTeamSize(format) ?? 2

  useEffect(() => {
    if (!isTeamFormat(format)) return
    setTeams(buildTeams(selected, getTeamSize(format)))
  }, [format, selected])

  function toggle(id) {
    setSelected(s => s.includes(id) ? s.filter(n => n !== id) : [...s, id])
  }

  const canSubmit = fmtIsTeam
    ? teams.length >= 2
    : selected.length >= 2

  async function submit(e) {
    e.preventDefault()
    if (!canSubmit || saving) return
    setSaving(true)
    setError(null)
    try {
      let participants
      if (fmtIsTeam) {
        participants = teams.map((memberIds, i) => ({
          id: `team-${i}`,
          name: `Team ${i + 1}`,
          memberIds,
        }))
      } else {
        participants = PLAYERS.filter(p => selected.includes(p.id))
          .map(p => ({ id: p.id, name: p.name, clan: p.clan }))
      }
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
        <label className="block text-xs font-display text-muted-foreground uppercase tracking-widest mb-3">Spiel</label>
        <div className="grid grid-cols-2 gap-2">
          {games.map(g => (
            <button key={g.name} type="button" onClick={() => setGameName(g.name)}
              className={`px-4 py-3 rounded-lg border text-left flex items-center gap-3 transition-colors
                ${gameName === g.name
                  ? 'border-kkk bg-kkk/10 text-foreground'
                  : 'border-border bg-surface text-secondary hover:border-border-strong hover:text-foreground'}`}>
              <span className="text-xl">{g.icon}</span>
              <span className="text-sm font-semibold">{g.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Format */}
      <div>
        <label className="block text-xs font-display text-muted-foreground uppercase tracking-widest mb-3">Format</label>
        <div className="grid grid-cols-2 gap-3">
          {FORMATS.map(f => (
            <button key={f.id} type="button" onClick={() => setFormat(f.id)}
              className={`px-4 py-3 rounded-lg border text-left transition-colors
                ${format === f.id
                  ? 'border-kkk bg-kkk/10 text-foreground'
                  : 'border-border bg-surface text-secondary hover:border-border-strong'}`}>
              <div className="font-semibold text-sm">{f.label}</div>
              <div className="text-xs text-muted-foreground mt-1">{f.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Players */}
      <div>
        <label className="block text-xs font-display text-muted-foreground uppercase tracking-widest mb-3">
          Spieler ({selected.length} ausgewählt
          {fmtIsTeam && ` · ${Math.floor(selected.length / tSize)} Teams à ${tSize}`})
        </label>
        {['KKK', 'AE'].map(clanTag => {
          const clanPlayers = PLAYERS.filter(p => p.clan === clanTag)
          const clan = CLANS[clanTag]
          return (
            <div key={clanTag} className="mb-4">
              <div className="text-xs font-display mb-2 flex items-center gap-2" style={{ color: clan.color }}>
                <span className="w-2 h-2 rounded-sm" style={{ background: clan.color }} />
                {clan.tag}
              </div>
              <div className="flex flex-wrap gap-2">
                {clanPlayers.map(p => {
                  const on = selected.includes(p.id)
                  return (
                    <button key={p.id} type="button" onClick={() => toggle(p.id)}
                      className={`px-3 py-2 rounded-lg border text-sm font-semibold transition-colors
                        ${on ? 'text-foreground' : 'border-border bg-surface text-muted-foreground hover:border-border-strong hover:text-secondary'}`}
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
            className="text-xs text-muted-foreground hover:text-secondary transition-colors">Alle</button>
          <span className="text-muted-foreground">·</span>
          <button type="button" onClick={() => setSelected([])}
            className="text-xs text-muted-foreground hover:text-secondary transition-colors">Keine</button>
        </div>
      </div>

      {/* Team builder */}
      {fmtIsTeam && teams.length >= 2 && (
        <TeamBuilder
          selected={selected}
          teamSize={tSize}
          teams={teams}
          onChange={setTeams}
        />
      )}
      {fmtIsTeam && teams.length < 2 && (
        <div className="text-xs text-muted-foreground">
          Mindestens {tSize * 2} Spieler für 2 Teams auswählen.
        </div>
      )}

      {error && (
        <div className="text-danger text-sm bg-danger/10 border border-danger/30 rounded-lg px-4 py-3">
          {error}
        </div>
      )}

      <button type="submit" disabled={!canSubmit || saving}
        className="px-8 py-3 bg-kkk hover:bg-kkk disabled:bg-card disabled:text-muted-foreground text-foreground font-display tracking-widest rounded-lg transition-colors text-sm">
        {saving ? 'WIRD ERSTELLT…' : 'TURNIER STARTEN'}
      </button>
    </form>
  )
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatLabel(format) {
  if (format === 'ffa') return 'Jeder gegen jeden'
  return FORMATS.find(f => f.id === format)?.label ?? 'Single Elimination'
}

function formatShort(format) {
  if (format === 'ffa') return 'FFA'
  return FORMATS.find(f => f.id === format)?.id?.toUpperCase() ?? 'Bracket'
}

// ── SalzBarometer ─────────────────────────────────────────────────────────────

function SalzBarometer({ tournament, onVote }) {
  const votes = tournament.saltyVotes ?? 0
  const chilis = Math.min(votes, 5)
  return (
    <div className="flex items-center gap-3 bg-surface border border-border rounded-lg px-4 py-3">
      <div className="flex-1">
        <div className="text-xs text-muted-foreground font-display tracking-widest uppercase mb-1">Salz-Barometer</div>
        <div className="text-xl" title={`${votes} Stimmen`}>
          {'🌶️'.repeat(chilis)}{'⬜'.repeat(5 - chilis)}
        </div>
      </div>
      <div className="text-right">
        <div className="text-muted-foreground text-xs mb-1">{votes} {votes === 1 ? 'Stimme' : 'Stimmen'}</div>
        <button
          onClick={onVote}
          className="px-3 py-1.5 bg-danger/10 border border-danger/30 hover:bg-danger/20 text-danger font-display text-xs tracking-widest rounded transition-colors"
        >
          🌶️ SALZIG
        </button>
      </div>
    </div>
  )
}

// ── BetWidget ─────────────────────────────────────────────────────────────────

function BetWidget({ tournament }) {
  const { placeBet, getBalance, getPlayerBet } = useCoins()
  const [who, setWho]       = useState(PLAYERS[0].id)
  const [side, setSide]     = useState('KKK')
  const [amount, setAmount] = useState(10)
  const [msg, setMsg]       = useState(null)
  const [err, setErr]       = useState(null)

  const existingBet = getPlayerBet(who, tournament.id)
  const balance     = getBalance(who)

  const sides = [
    { id: 'KKK', label: '🔵 KKK' },
    { id: 'AE',  label: '🟠 AE'  },
    ...tournament.participants
      .filter(p => !isTeamFormat(tournament.format))
      .map(p => ({ id: p.id, label: p.name })),
  ]

  async function handleBet() {
    setMsg(null)
    setErr(null)
    try {
      await placeBet(who, tournament.id, side, amount)
      setMsg(`Wette platziert: ${amount} Coins auf ${side}.`)
      setTimeout(() => setMsg(null), 4000)
    } catch (e) {
      setErr(e.message)
      setTimeout(() => setErr(null), 4000)
    }
  }

  return (
    <div className="bg-card border border-border rounded-xl p-5 space-y-4">
      <div className="flex items-center gap-2">
        <span className="text-lg">💰</span>
        <h3 className="font-display text-sm font-black text-secondary uppercase tracking-widest">Auf wen wettest du?</h3>
      </div>

      {existingBet ? (
        <div className="text-sm text-primary bg-primary/10 border border-primary/20 rounded-lg px-4 py-3">
          Du ({who}) hast bereits {existingBet.amount} Coins auf <strong>{existingBet.side}</strong> gesetzt.
        </div>
      ) : (
        <div className="flex items-end gap-3 flex-wrap">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-display text-muted-foreground uppercase tracking-widest">Ich bin:</label>
            <select
              value={who}
              onChange={e => setWho(e.target.value)}
              className="bg-surface border border-border text-foreground rounded-lg px-3 py-2 text-sm"
            >
              {PLAYERS.map(p => (
                <option key={p.id} value={p.id}>{p.name} ({getBalance(p.id)} 💰)</option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-display text-muted-foreground uppercase tracking-widest">Wettziel:</label>
            <select
              value={side}
              onChange={e => setSide(e.target.value)}
              className="bg-surface border border-border text-foreground rounded-lg px-3 py-2 text-sm"
            >
              {sides.map(s => (
                <option key={s.id} value={s.id}>{s.label}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-display text-muted-foreground uppercase tracking-widest">
              Einsatz (max {balance}):
            </label>
            <input
              type="number"
              min="1"
              max={balance}
              value={amount}
              onChange={e => setAmount(Math.min(Number(e.target.value), balance))}
              className="bg-surface border border-border text-foreground rounded-lg px-3 py-2 text-sm w-24"
            />
          </div>

          <button
            onClick={handleBet}
            disabled={amount < 1 || amount > balance}
            className="px-4 py-2 bg-primary/20 border border-primary/40 hover:bg-primary/30 disabled:opacity-40 text-primary font-display text-xs tracking-widest rounded-lg transition-colors"
          >
            Wette platzieren
          </button>
        </div>
      )}

      {msg && <p className="text-success text-sm">{msg}</p>}
      {err && <p className="text-danger text-sm">{err}</p>}
    </div>
  )
}

// ── TournamentDetail ──────────────────────────────────────────────────────────

function TournamentDetail({ tournament, recordToggle, updateFFARanking, finishTournament, voteSalz, games, nemesisPairs }) {
  const game   = games.find(g => g.name === tournament.gameName) ?? null
  const isTeam = isTeamFormat(tournament.format)

  const champion   = tournament.format === 'ffa'
    ? tournament.ranking?.[0]
    : getChampion(tournament.bracket)
  const champPart  = tournament.participants.find(p => p.id === champion)
  const champName  = champPart?.name ?? champion

  const participantLabel = isTeam
    ? `${tournament.participants.length} Teams`
    : `${tournament.participants.length} Spieler`

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-black text-foreground tracking-widest flex items-center gap-3">
            <span className="text-3xl">{game?.icon ?? '🎮'}</span>
            {tournament.gameName}
          </h1>
          <div className="text-xs text-muted-foreground mt-1 tracking-wider">
            {participantLabel} · {formatLabel(tournament.format)}
            {tournament.status === 'done' && <span className="ml-2 text-muted-foreground">· Abgeschlossen</span>}
          </div>
        </div>
        <Link to="/tournament" className="text-sm text-muted-foreground hover:text-secondary transition-colors">← Alle</Link>
      </div>

      {tournament.format === 'ffa' ? (
        <div className="space-y-4">
          {tournament.status === 'done' && champName && (
            <div className="border border-primary/30 bg-primary/5 rounded-xl p-5 flex items-center gap-4">
              <span className="text-2xl">👑</span>
              <div>
                <div className="text-primary font-display text-xl font-black tracking-widest">CHAMPION: {champName}</div>
              </div>
            </div>
          )}
          <FFAEditor
            tournament={tournament}
            onUpdateRanking={ranking => updateFFARanking(tournament.id, ranking)}
          />
          {tournament.status === 'active' && champion && (
            <button onClick={() => finishTournament(tournament)}
              className="px-5 py-2.5 bg-primary/20 border border-primary/40 hover:bg-primary/30 text-primary font-display text-xs tracking-widest rounded-lg transition-colors">
              ✓ TURNIER ABSCHLIESSEN
            </button>
          )}
        </div>
      ) : (
        <BracketView
          tournament={tournament}
          onToggle={(rIdx, mIdx, pid) => recordToggle(tournament, rIdx, mIdx, pid)}
          onFinish={() => finishTournament(tournament)}
          nemesisPairs={nemesisPairs}
        />
      )}

      <SalzBarometer tournament={tournament} onVote={() => voteSalz(tournament.id)} />

      {tournament.status === 'active' && <BetWidget tournament={tournament} />}

      <MvpVoting tournament={tournament} />

      <ChatBox tournamentId={tournament.id} />
    </div>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function TournamentPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { tournaments, loading, createTournament, recordToggle, updateFFARanking, finishTournament, voteSalz } = useTournaments()
  const { games } = useGames()
  const { scoring } = useScoring()
  const [showCreate, setShowCreate] = useState(false)

  const tournament = id ? tournaments.find(t => t.id === id) : null

  // Build a set of nemesis pairs (a-b) from historical h2h data
  const nemesisPairs = useMemo(() => {
    const { players, h2h } = deriveStats(tournaments, scoring, games)
    const pairs = new Set()
    for (const p of players) {
      const ag = deriveAngstgegner(p.id, h2h, players)
      if (ag) pairs.add(`${p.id}-${ag.id}`)
    }
    return pairs
  }, [tournaments, scoring, games])

  async function handleCreate(gameName, format, participants) {
    const ref = await createTournament(gameName, format, participants)
    navigate(`/tournament/${ref.id}`)
  }

  if (loading) return <div className="text-muted-foreground text-sm">Verbinde mit Firebase…</div>

  if (id && !tournament) return (
    <div className="text-muted-foreground text-sm">
      Turnier nicht gefunden. <Link to="/tournament" className="text-kkk hover:underline">Zurück</Link>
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
        nemesisPairs={nemesisPairs}
      />
    )
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-black text-foreground tracking-widest">TURNIERE</h1>
        <button onClick={() => setShowCreate(v => !v)}
          className="px-4 py-2 border font-display text-xs tracking-widest rounded-lg transition-colors border-kkk/40 text-kkk hover:bg-kkk/10">
          {showCreate ? '✕ ABBRECHEN' : '+ NEUES TURNIER'}
        </button>
      </div>

      {showCreate && (
        <div className="bg-card border border-border rounded-xl p-6">
          <CreateForm onCreate={handleCreate} games={games} />
        </div>
      )}

      {tournaments.length === 0 && !showCreate ? (
        <div className="text-muted-foreground text-sm">Noch keine Turniere.</div>
      ) : (
        <div className="space-y-2">
          {tournaments.map(t => {
            const game   = games.find(g => g.name === t.gameName) ?? null
            const isTeam = isTeamFormat(t.format)
            const countLabel = isTeam
              ? `${t.participants.length} Teams`
              : `${t.participants.length} Spieler`
            return (
              <button key={t.id} onClick={() => navigate(`/tournament/${t.id}`)}
                className="w-full flex items-center justify-between bg-surface border border-border rounded-lg px-5 py-4 hover:border-border-strong transition-colors text-left group">
                <div className="flex items-center gap-4">
                  <span className="text-2xl">{game?.icon ?? '🎮'}</span>
                  <div>
                    <div className="font-semibold text-foreground">{t.gameName}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      {countLabel} · {formatShort(t.format)}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-5">
                  {t.champion && <span className="text-primary text-sm">👑 {t.champion}</span>}
                  <span className={`text-xs font-display tracking-widest ${t.status === 'active' ? 'text-success' : 'text-muted-foreground'}`}>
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
