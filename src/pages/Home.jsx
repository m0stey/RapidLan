import { Link } from 'react-router-dom'
import {
  Crown, Zap, Flame, Trophy, ArrowRight, Radio, Users,
} from 'lucide-react'
import ClanWarBar from '../components/ClanWarBar'
import { Panel, PanelHeader, PanelBody } from '../components/Panel'
import { GameIcon } from '../lib/gameIcon'
import { ClanTag } from '../lib/ui'
import { useCountUp } from '../lib/useCountUp'
import { useTournaments } from '../hooks/useFirestore'
import { deriveStats, deriveClanScore, deriveElo } from '../engine/stats'
import { useScoring } from '../contexts/SettingsContext'
import { useGames } from '../contexts/GamesContext'
import { CLANS, PLAYERS } from '../config'

function buildGameStats(tournaments) {
  const stats = {}
  for (const t of tournaments.filter(t => t.status === 'done')) {
    const champId = t.format === 'ffa'
      ? t.ranking?.[0]
      : t.bracket?.rounds?.[t.bracket.rounds.length - 1]?.[0]?.winner
    if (!champId) continue
    const champPlayer = PLAYERS.find(p => p.id === champId)
    if (!champPlayer) continue
    if (!stats[t.gameName]) stats[t.gameName] = { KKK: 0, AE: 0 }
    stats[t.gameName][champPlayer.clan] = (stats[t.gameName][champPlayer.clan] ?? 0) + 1
  }
  return stats
}

function CountNumber({ value, className }) {
  const v = useCountUp(value)
  return <span className={className}>{v}</span>
}

function StatTile({ icon: Icon, label, value, accent = 'primary' }) {
  const color =
    accent === 'kkk' ? 'text-kkk' :
    accent === 'ae'  ? 'text-ae'  :
    accent === 'success' ? 'text-success' : 'text-primary'
  return (
    <Panel accent={accent} className="flex items-center gap-4 px-5 py-4">
      <div className={`rounded-sm border border-border bg-surface-2 p-2.5 ${color}`}>
        <Icon className="size-5" strokeWidth={1.75} />
      </div>
      <div className="min-w-0">
        <div className="text-[9px] font-bold uppercase tracking-[0.25em] text-muted-foreground">{label}</div>
        <CountNumber value={value} className={`font-mono text-2xl font-bold tabular-nums ${color}`} />
      </div>
    </Panel>
  )
}

function SectionTitle({ icon: Icon, children, action }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-3">
      <h2 className="flex items-center gap-2 font-display text-base uppercase tracking-wide text-foreground">
        {Icon && <Icon className="size-4 text-muted-foreground" strokeWidth={2} />}
        {children}
      </h2>
      {action}
    </div>
  )
}

export default function Home() {
  const { tournaments, loading } = useTournaments()
  const { scoring } = useScoring()
  const { games } = useGames()
  const { players, kings } = deriveStats(tournaments, scoring, games)
  const clanScore  = deriveClanScore(players)
  const gameStats  = buildGameStats(tournaments)

  const active = tournaments.filter(t => t.status === 'active')
  const recent = tournaments.filter(t => t.status === 'done').slice(0, 5)
  const topPlayers = [...players].filter(p => p.played > 0).sort((a, b) => b.points - a.points).slice(0, 5)
  const kingEntries = Object.entries(kings)

  const elos = deriveElo(tournaments)
  const eloRanking = [...players]
    .filter(p => p.played > 0)
    .map(p => ({ ...p, elo: elos[p.id] ?? 1000 }))
    .sort((a, b) => b.elo - a.elo)
    .slice(0, 5)

  const doneTournaments = tournaments.filter(t => t.status === 'done')
  const totalSalt = doneTournaments.reduce((sum, t) => sum + (t.saltyVotes ?? 0), 0)
  const saltiestT = doneTournaments.length > 0
    ? [...doneTournaments].sort((a, b) => (b.saltyVotes ?? 0) - (a.saltyVotes ?? 0))[0]
    : null

  const activePlayers = players.filter(p => p.played > 0).length

  return (
    <div className="space-y-8">
      {/* Page header */}
      <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.3em] text-primary">Season 26 · Velen</p>
          <h1 className="font-display text-5xl uppercase leading-none text-foreground">Dashboard</h1>
        </div>
        <Link
          to="/beamer"
          className="inline-flex items-center gap-2 self-start rounded-sm border border-border bg-card px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-widest text-muted-foreground transition-colors hover:border-primary/60 hover:text-primary sm:self-auto"
        >
          <Radio className="size-3.5" /> Beamer-Modus
        </Link>
      </div>

      {/* Clan war — the headline */}
      <ClanWarBar kkkScore={clanScore.KKK} aeScore={clanScore.AE} gameStats={gameStats} />

      {/* Quick stats */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile icon={Trophy} label="Turniere" value={doneTournaments.length} accent="primary" />
        <StatTile icon={Crown} label="Champions" value={kingEntries.length} accent="success" />
        <StatTile icon={Users} label="Aktive Spieler" value={activePlayers} accent="kkk" />
        <StatTile icon={Flame} label="Salz gesamt" value={totalSalt} accent="ae" />
      </div>

      {/* Active tournaments */}
      {active.length > 0 && (
        <section>
          <SectionTitle icon={Radio}>Aktive Turniere</SectionTitle>
          <div className="space-y-2">
            {active.map(t => {
              const game = games.find(g => g.name === t.gameName) ?? null
              return (
                <Link key={t.id} to={`/tournament/${t.id}`} className="group block">
                  <Panel accent="success" className="flex items-center justify-between px-5 py-4 hover:border-success/40">
                    <div className="flex items-center gap-4">
                      <div className="rounded-sm border border-border bg-surface-2 p-2.5 text-success">
                        <GameIcon game={game} className="size-5" />
                      </div>
                      <div>
                        <div className="font-semibold text-foreground">{t.gameName}</div>
                        <div className="mt-0.5 text-xs text-muted-foreground">
                          {t.participants.length} Spieler · {t.format === 'ffa' ? 'FFA' : 'Bracket'}
                        </div>
                      </div>
                    </div>
                    <span className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-widest text-success">
                      <span className="relative flex size-2">
                        <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-75" />
                        <span className="relative inline-flex size-2 rounded-full bg-success" />
                      </span>
                      Live
                      <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </Panel>
                </Link>
              )
            })}
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Season ranking */}
        <section>
          <SectionTitle icon={Trophy}>Saison-Rangliste</SectionTitle>
          <Panel>
            {loading ? (
              <PanelBody className="text-sm text-muted-foreground">Lade…</PanelBody>
            ) : topPlayers.length === 0 ? (
              <PanelBody className="text-sm text-muted-foreground">Noch keine Punkte — spielt ein Turnier.</PanelBody>
            ) : (
              <div className="divide-y divide-border">
                {topPlayers.map((p, i) => (
                  <Link
                    key={p.id}
                    to={`/players/${p.id}`}
                    className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-surface-2"
                  >
                    <span className={`w-5 text-right font-mono text-sm font-bold tabular-nums ${i === 0 ? 'text-primary' : 'text-muted-foreground'}`}>
                      {i + 1}
                    </span>
                    {i === 0
                      ? <Crown className="size-4 text-primary" strokeWidth={2} />
                      : <span className="size-4" />}
                    <span className="flex-1 truncate font-semibold text-foreground">{p.name}</span>
                    <ClanTag clan={p.clan} />
                    <span className="w-10 text-right font-mono text-sm font-bold tabular-nums text-primary">{p.points}</span>
                  </Link>
                ))}
              </div>
            )}
          </Panel>
        </section>

        {/* Game kings */}
        <section>
          <SectionTitle icon={Crown}>Könige der Disziplinen</SectionTitle>
          <Panel>
            {kingEntries.length === 0 ? (
              <PanelBody className="text-sm text-muted-foreground">Noch keine Champions gekrönt.</PanelBody>
            ) : (
              <div className="grid grid-cols-2 gap-px bg-border">
                {kingEntries.map(([game, k]) => {
                  const g = games.find(x => x.name === game) ?? null
                  return (
                    <div key={game} className="bg-card p-4">
                      <div className="mb-2 flex items-center gap-2 text-muted-foreground">
                        <GameIcon game={g} className="size-4" />
                        <span className="truncate text-[11px] uppercase tracking-wider">{game}</span>
                      </div>
                      <div className="font-semibold text-foreground">{k.name}</div>
                      <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                        <ClanTag clan={k.clan} />
                        <span>· {k.wins}× Titel</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </Panel>
        </section>
      </div>

      {/* Elo + salt */}
      {(eloRanking.length > 0 || totalSalt > 0) && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {eloRanking.length > 0 && (
            <section>
              <SectionTitle icon={Zap}>Elo-Rating</SectionTitle>
              <Panel accent="kkk">
                <div className="divide-y divide-border">
                  {eloRanking.map((p, i) => (
                    <Link
                      key={p.id}
                      to={`/players/${p.id}`}
                      className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-surface-2"
                    >
                      <span className={`w-5 text-right font-mono text-sm font-bold tabular-nums ${i === 0 ? 'text-kkk' : 'text-muted-foreground'}`}>
                        {i + 1}
                      </span>
                      {i === 0
                        ? <Zap className="size-4 text-kkk" strokeWidth={2} />
                        : <span className="size-4" />}
                      <span className="flex-1 truncate font-semibold text-foreground">{p.name}</span>
                      <ClanTag clan={p.clan} />
                      <span className="w-12 text-right font-mono text-sm font-bold tabular-nums text-kkk">{p.elo}</span>
                    </Link>
                  ))}
                </div>
              </Panel>
            </section>
          )}

          {totalSalt > 0 && (
            <section>
              <SectionTitle icon={Flame}>Träne von Velen</SectionTitle>
              <Panel accent="ae">
                <PanelBody className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Gesamt-Salzigkeit</span>
                    <div className="flex items-center gap-1.5 font-mono text-lg font-bold tabular-nums text-ae">
                      <Flame className="size-4" />
                      {totalSalt}
                    </div>
                  </div>
                  {saltiestT && (saltiestT.saltyVotes ?? 0) > 0 && (
                    <div className="flex items-center justify-between border-t border-border pt-4">
                      <div>
                        <div className="mb-1 text-[10px] uppercase tracking-widest text-muted-foreground">Salzigstes Turnier</div>
                        <Link to={`/tournament/${saltiestT.id}`} className="font-semibold text-foreground transition-colors hover:text-ae">
                          {saltiestT.gameName}
                        </Link>
                      </div>
                      <div className="flex items-center gap-0.5 text-ae">
                        {Array.from({ length: Math.min(saltiestT.saltyVotes, 5) }).map((_, i) => (
                          <Flame key={i} className="size-4" />
                        ))}
                      </div>
                    </div>
                  )}
                </PanelBody>
              </Panel>
            </section>
          )}
        </div>
      )}

      {/* Recent results */}
      {recent.length > 0 && (
        <section>
          <SectionTitle
            icon={Trophy}
            action={
              <Link to="/history" className="flex items-center gap-1 font-mono text-[11px] font-bold uppercase tracking-widest text-muted-foreground transition-colors hover:text-foreground">
                Alle <ArrowRight className="size-3.5" />
              </Link>
            }
          >
            Letzte Ergebnisse
          </SectionTitle>
          <Panel>
            <div className="divide-y divide-border">
              {recent.map(t => {
                const game = games.find(g => g.name === t.gameName) ?? null
                return (
                  <Link
                    key={t.id}
                    to={`/tournament/${t.id}`}
                    className="flex items-center justify-between px-4 py-3 transition-colors hover:bg-surface-2"
                  >
                    <div className="flex items-center gap-3">
                      <GameIcon game={game} className="size-4 text-muted-foreground" />
                      <span className="text-foreground">{t.gameName}</span>
                      <span className="text-xs text-muted-foreground">{t.format === 'ffa' ? 'FFA' : 'Bracket'}</span>
                    </div>
                    {t.champion && (
                      <span className="flex items-center gap-1.5 text-sm font-semibold text-primary">
                        <Crown className="size-4" strokeWidth={2} />
                        {t.champion}
                      </span>
                    )}
                  </Link>
                )
              })}
            </div>
          </Panel>
        </section>
      )}
    </div>
  )
}
