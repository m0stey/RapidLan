import { useState, useEffect, useRef } from 'react'
import { useScoring } from '../contexts/SettingsContext'
import { useGames } from '../contexts/GamesContext'
import { useTournaments } from '../hooks/useFirestore'
import { DEFAULT_SCORING, MULTIPLIER_OPTIONS } from '../config'

// ── Stepper ────────────────────────────────────────────────────────────────
function Stepper({ value, onChange, min = 0, max = 50 }) {
  return (
    <div className="flex items-center gap-1">
      <button
        onClick={() => onChange(Math.max(min, value - 1))}
        className="w-7 h-7 rounded border border-border bg-surface text-secondary hover:text-foreground hover:border-border-strong transition-colors text-sm font-bold leading-none"
      >−</button>
      <input
        type="number"
        value={value}
        onChange={e => onChange(Math.max(min, Math.min(max, parseInt(e.target.value) || 0)))}
        className="w-14 text-center bg-surface border border-border rounded text-foreground font-display text-sm py-1 outline-none focus:border-kkk transition-colors"
      />
      <button
        onClick={() => onChange(Math.min(max, value + 1))}
        className="w-7 h-7 rounded border border-border bg-surface text-secondary hover:text-foreground hover:border-border-strong transition-colors text-sm font-bold leading-none"
      >+</button>
    </div>
  )
}

// ── Section wrapper ────────────────────────────────────────────────────────
function Section({ title, children }) {
  return (
    <div className="bg-card border border-border rounded-xl p-6 space-y-5">
      <h2 className="font-display text-xs tracking-widest text-secondary uppercase">{title}</h2>
      {children}
    </div>
  )
}

function Row({ label, desc, children }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <div className="text-foreground font-semibold text-sm">{label}</div>
        {desc && <div className="text-muted-foreground text-xs mt-0.5">{desc}</div>}
      </div>
      {children}
    </div>
  )
}

function exportJSON(tournaments) {
  const data = {
    exportedAt: new Date().toISOString(),
    season: 'S26',
    tournaments,
  }
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url  = URL.createObjectURL(blob)
  const a    = document.createElement('a')
  a.href = url
  a.download = `rapidlan-${new Date().toISOString().split('T')[0]}.json`
  a.click()
  URL.revokeObjectURL(url)
}

// ── Main page ──────────────────────────────────────────────────────────────
export default function SettingsPage() {
  const { scoring: remote, saveScoring } = useScoring()
  const { games } = useGames()
  const { tournaments } = useTournaments()
  const [local, setLocal]       = useState(remote)
  const [status, setStatus]     = useState(null) // 'saving' | 'saved'
  const pendingRef              = useRef(local)
  const timerRef                = useRef(null)

  // Sync when remote changes from another client
  useEffect(() => { setLocal(remote) }, [remote])

  function scheduleSave(next) {
    pendingRef.current = next
    clearTimeout(timerRef.current)
    setStatus('saving')
    timerRef.current = setTimeout(async () => {
      await saveScoring(pendingRef.current)
      setStatus('saved')
      setTimeout(() => setStatus(null), 2000)
    }, 600)
  }

  function update(fn) {
    setLocal(prev => {
      const next = JSON.parse(JSON.stringify(prev))
      fn(next)
      scheduleSave(next)
      return next
    })
  }

  function setBracket(key, val) {
    update(s => { s.bracket[key] = val })
  }

  function setFfa(index, val) {
    update(s => { s.ffa[index] = val })
  }

  function setFfaDefault(val) {
    update(s => { s.ffaDefault = val })
  }

  function setMatchWinBonus(val) {
    update(s => { s.matchWinBonus = val })
  }

  function setMultiplier(type, val) {
    update(s => { s.gameMultipliers[type] = val })
  }

  function reset() {
    const next = JSON.parse(JSON.stringify(DEFAULT_SCORING))
    setLocal(next)
    scheduleSave(next)
  }

  // Live preview: what does a bracket champion earn in a shooter vs a party game?
  const bracketChampBase = local.bracket.champion
  const shooterPts  = Math.round(bracketChampBase * (local.gameMultipliers.shooter ?? 1))
  const partyPts    = Math.round(bracketChampBase * (local.gameMultipliers.party   ?? 1))
  const ffaWinnerPts = local.ffa[0] ?? 10

  const gamesByType = games.reduce((acc, g) => {
    acc[g.type] = acc[g.type] ?? []
    acc[g.type].push(g.name)
    return acc
  }, {})

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-black text-foreground tracking-widest">EINSTELLUNGEN</h1>
        <span className={`text-xs font-display tracking-wider transition-all duration-300 ${
          status === 'saved'  ? 'text-success' :
          status === 'saving' ? 'text-muted-foreground'  : 'opacity-0'
        }`}>
          {status === 'saved' ? '✓ GESPEICHERT' : 'SPEICHERT…'}
        </span>
      </div>

      {/* Bracket Points */}
      <Section title="Bracket-Punkte">
        <p className="text-muted-foreground text-xs">Punkte je Abschneiden in K.o.-Turnieren.</p>
        <div className="grid grid-cols-1 gap-4">
          <Row label="Champion" desc="Gewinnt das Finale [#1]">
            <Stepper value={local.bracket.champion} onChange={v => setBracket('champion', v)} min={0} max={100} />
          </Row>
          <Row label="Finalist" desc="Verliert das Finale [#2]">
            <Stepper value={local.bracket.finalist} onChange={v => setBracket('finalist', v)} min={0} max={100} />
          </Row>
          <Row label="Halbfinale" desc="Verliert im Halbfinale [#3]">
            <Stepper value={local.bracket.semifinal} onChange={v => setBracket('semifinal', v)} min={0} max={100} />
          </Row>
          <Row label="Teilnahme" desc="Alle anderen Teilnehmer [#4+]">
            <Stepper value={local.bracket.participant} onChange={v => setBracket('participant', v)} min={0} max={50} />
          </Row>
        </div>
      </Section>

      {/* FFA Points */}
      <Section title="FFA-Punkte (Jeder-gegen-jeden)">
        <p className="text-muted-foreground text-xs">Punkte je Platzierung für Free-For-All Spieleformate.</p>
        <div className="grid grid-cols-1 gap-4">
          {local.ffa.map((pts, i) => (
            <Row key={i} label={`Platz ${i + 1}`}>
              <Stepper value={pts} onChange={v => setFfa(i, v)} min={0} max={100} />
            </Row>
          ))}
          <Row label="Platz 7+" desc="Alle weiteren Plätze">
            <Stepper value={local.ffaDefault} onChange={setFfaDefault} min={0} max={50} />
          </Row>
        </div>
      </Section>

      {/* Bonus */}
      <Section title="Boni">
        <Row
          label="Match-Sieg-Bonus"
          desc="Zusätzliche Punkte pro gewonnenem Match im Bracket"
        >
          <Stepper value={local.matchWinBonus} onChange={setMatchWinBonus} min={0} max={20} />
        </Row>
      </Section>

      {/* Game Multipliers */}
      <Section title="Spiel-Multiplikatoren">
        <p className="text-muted-foreground text-xs">
          Alle Punkte eines Turniers werden mit dem Faktor des jeweiligen Spieltyps multipliziert.
        </p>
        <div className="grid grid-cols-1 gap-4">
          {Object.entries(local.gameMultipliers).map(([type, val]) => (
            <Row
              key={type}
              label={type.charAt(0).toUpperCase() + type.slice(1)}
              desc={gamesByType[type]?.join(', ') ?? ''}
            >
              <select
                value={val}
                onChange={e => setMultiplier(type, parseFloat(e.target.value))}
                className="bg-surface border border-border text-foreground rounded-lg px-3 py-1.5 text-sm font-display outline-none focus:border-kkk transition-colors cursor-pointer"
              >
                {MULTIPLIER_OPTIONS.map(opt => (
                  <option key={opt} value={opt}>
                    {opt === 1 ? '×1 (Standard)' : `×${opt}`}
                  </option>
                ))}
              </select>
            </Row>
          ))}
        </div>
      </Section>

      {/* Live Preview */}
      <Section title="Vorschau">
        <p className="text-muted-foreground text-xs">Was ein Champion mit den aktuellen Einstellungen verdient.</p>
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: 'Bracket-Champion',      pts: local.bracket.champion, sub: 'Ohne Multiplikator' },
            { label: 'Bracket-Champion (FFA)', pts: ffaWinnerPts,          sub: 'FFA Platz 1'        },
            { label: `Shooter-Champion`,       pts: shooterPts,             sub: `×${local.gameMultipliers.shooter} Multiplikator` },
            { label: `Party-Champion`,         pts: partyPts,               sub: `×${local.gameMultipliers.party} Multiplikator`   },
          ].map(({ label, pts, sub }) => (
            <div key={label} className="bg-surface border border-border rounded-lg px-4 py-3">
              <div className="text-muted-foreground text-xs">{label}</div>
              <div className="font-display text-2xl font-black text-primary mt-1">{pts}</div>
              <div className="text-muted-foreground text-xs mt-0.5">{sub}</div>
            </div>
          ))}
        </div>
        {local.matchWinBonus > 0 && (
          <p className="text-xs text-muted-foreground mt-2">
            + {local.matchWinBonus} Punkt{local.matchWinBonus !== 1 ? 'e' : ''} je gewonnenem Match (Bracket)
          </p>
        )}
      </Section>

      {/* Data Export */}
      <Section title="Daten">
        <Row label="Saison-Export" desc="Alle Turnierdaten als JSON herunterladen">
          <button
            onClick={() => exportJSON(tournaments)}
            className="px-4 py-2 border border-border-strong text-secondary hover:text-foreground hover:border-border-strong font-display text-xs tracking-widest rounded-lg transition-colors"
          >
            ⬇ JSON EXPORT
          </button>
        </Row>
      </Section>

      {/* Reset */}
      <div className="flex justify-end">
        <button
          onClick={reset}
          className="px-4 py-2 border border-danger/30 text-danger/70 hover:text-danger hover:border-danger/60 font-display text-xs tracking-widest rounded-lg transition-colors"
        >
          Auf Standard zurücksetzen
        </button>
      </div>
    </div>
  )
}
