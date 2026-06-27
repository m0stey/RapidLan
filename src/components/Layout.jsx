import { useState, useEffect, useMemo } from 'react'
import { Outlet, NavLink, Link } from 'react-router-dom'
import {
  LayoutDashboard, Trophy, Users, History, Shield, Settings,
  PanelLeftClose, PanelLeftOpen, Tv, Coins,
} from 'lucide-react'
import { useScoring } from '../contexts/SettingsContext'
import { useGames } from '../contexts/GamesContext'
import { useTournaments } from '../hooks/useFirestore'
import { deriveStats, deriveClanScore } from '../engine/stats'

const NAV = [
  { to: '/',           label: 'Dashboard',    icon: LayoutDashboard, end: true  },
  { to: '/tournament', label: 'Turniere',     icon: Trophy,          end: false },
  { to: '/players',    label: 'Spieler',      icon: Users,           end: false },
  { to: '/history',    label: 'Verlauf',      icon: History,         end: false },
  { to: '/roster',     label: 'Roster',       icon: Shield,          end: false },
  { to: '/settings',   label: 'Einstellungen',icon: Settings,        end: false },
  { to: '/coins',      label: 'Coins',        icon: Coins,           end: false },
]

function AppSidebar({ collapsed }) {
  return (
    <aside className={`flex flex-col border-r border-border bg-card shrink-0 transition-all duration-300 ease-out ${collapsed ? 'w-14' : 'w-56'}`}>
      {/* Logo */}
      <div className="flex h-[57px] items-center gap-2.5 overflow-hidden border-b border-border px-3">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-sm bg-primary font-display text-lg text-primary-foreground select-none">
          R
        </div>
        {!collapsed && (
          <div className="flex min-w-0 flex-col leading-tight">
            <span className="font-display text-lg uppercase text-foreground">RapidLan</span>
            <span className="text-[9px] uppercase tracking-[0.2em] text-muted-foreground">Velen · S26</span>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-0.5 px-2 py-3">
        {!collapsed && (
          <p className="px-2 pb-2 text-[9px] font-bold uppercase tracking-[0.25em] text-muted-foreground">Navigation</p>
        )}
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            title={collapsed ? label : undefined}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-sm px-2 py-2 text-[11px] font-mono font-bold uppercase tracking-widest transition-colors ${
                isActive
                  ? 'border-l-2 border-primary bg-surface-2 pl-1.5 text-foreground'
                  : 'text-muted-foreground hover:bg-surface-2 hover:text-foreground'
              }`
            }
          >
            <Icon className="size-4 shrink-0" />
            {!collapsed && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Beamer link + footer */}
      <div className="border-t border-border px-2 py-3">
        <Link
          to="/beamer"
          target="_blank"
          rel="noopener noreferrer"
          title={collapsed ? 'Beamer' : undefined}
          className="flex items-center gap-3 rounded-sm px-2 py-2 text-[11px] font-mono font-bold uppercase tracking-widest text-muted-foreground transition-colors hover:bg-surface-2 hover:text-primary"
        >
          <Tv className="size-4 shrink-0" />
          {!collapsed && <span>Beamer</span>}
        </Link>
        {!collapsed && (
          <p className="mt-2 px-2 text-[9px] uppercase tracking-[0.25em] text-muted-foreground">
            Tournament Engine · v2.4
          </p>
        )}
      </div>
    </aside>
  )
}

function ClanWarHeader({ collapsed, onToggle }) {
  const { tournaments } = useTournaments()
  const { scoring } = useScoring()
  const { games } = useGames()
  const { players } = useMemo(() => deriveStats(tournaments, scoring, games), [tournaments, scoring, games])
  const clanScore = deriveClanScore(players)
  const kkkScore = clanScore.KKK ?? 0
  const aeScore  = clanScore.AE  ?? 0
  const total    = kkkScore + aeScore
  const kkkPct   = total === 0 ? 50 : (kkkScore / total) * 100
  const leading  = kkkScore === aeScore ? 'tie' : kkkScore > aeScore ? 'KKK' : 'AE'

  // Clan-Theme-Umschalter: set data-clan on <html> so CSS vars switch accent color
  useEffect(() => {
    document.documentElement.dataset.clan = leading
    return () => { delete document.documentElement.dataset.clan }
  }, [leading])

  return (
    <header className="sticky top-0 z-40 h-[57px] border-b border-border bg-background/95 backdrop-blur-md">
      <div className="flex h-full items-center gap-4 px-4">
        {/* Sidebar toggle */}
        <button
          type="button"
          onClick={onToggle}
          title={collapsed ? 'Sidebar öffnen' : 'Sidebar schließen'}
          className="shrink-0 rounded-sm p-1.5 text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground"
        >
          {collapsed
            ? <PanelLeftOpen className="size-4" />
            : <PanelLeftClose className="size-4" />
          }
        </button>

        {/* Score bar */}
        <div className="flex flex-1 items-center justify-center gap-3 sm:gap-5">
          <div className="flex flex-col items-end leading-none">
            <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-kkk">KKK</span>
            <span className={`font-mono text-3xl font-bold tabular-nums transition-opacity ${leading === 'KKK' ? 'text-foreground' : 'text-foreground/40'}`}>
              {String(kkkScore).padStart(2, '0')}
            </span>
          </div>

          <div className="flex w-full max-w-xs flex-col items-center gap-1.5 sm:max-w-sm">
            <span className="text-[9px] font-bold uppercase tracking-[0.3em] text-muted-foreground">Clan War · S26</span>
            <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-surface-2">
              <div className="absolute inset-y-0 left-0 bg-kkk transition-all duration-700" style={{ width: `${kkkPct}%` }} />
              <div className="absolute inset-y-0 right-0 bg-ae transition-all duration-700" style={{ width: `${100 - kkkPct}%` }} />
              <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-background" />
            </div>
          </div>

          <div className="flex flex-col items-start leading-none">
            <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-ae">AE</span>
            <span className={`font-mono text-3xl font-bold tabular-nums transition-opacity ${leading === 'AE' ? 'text-foreground' : 'text-foreground/40'}`}>
              {String(aeScore).padStart(2, '0')}
            </span>
          </div>
        </div>

        <div className="w-9 shrink-0" />
      </div>
    </header>
  )
}

export default function Layout() {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <div className="flex min-h-screen w-full bg-background text-foreground">
      <AppSidebar collapsed={collapsed} />
      <div className="flex min-w-0 flex-1 flex-col">
        <ClanWarHeader collapsed={collapsed} onToggle={() => setCollapsed(c => !c)} />
        <main className="flex-1 px-4 py-6 sm:px-6 sm:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
