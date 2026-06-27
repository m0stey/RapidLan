import { Outlet, NavLink } from 'react-router-dom'

const LINKS = [
  { to: '/',           label: 'Home',            end: true  },
  { to: '/tournament', label: 'Turniere',         end: false },
  { to: '/players',    label: 'Spieler',          end: false },
  { to: '/history',    label: 'Verlauf',          end: false },
  { to: '/roster',     label: 'Roster',           end: false },
  { to: '/settings',   label: '⚙ Einstellungen',  end: false },
]

export default function Layout() {
  const linkClass = ({ isActive }) =>
    `px-4 py-2 font-gaming text-xs tracking-widest uppercase transition-colors ${
      isActive ? 'text-white border-b-2 border-sky-400' : 'text-zinc-500 hover:text-zinc-200'
    }`

  return (
    <div className="min-h-screen bg-bg font-ui">
      <header className="border-b border-border sticky top-0 z-50 bg-bg/95 backdrop-blur">
        <div className="max-w-7xl mx-auto px-8 flex items-center gap-8 h-14">
          <NavLink to="/" className="font-gaming font-black text-base tracking-widest text-white select-none">
            RAPID<span className="text-sky-400">LAN</span>
          </NavLink>
          <nav className="flex gap-1 flex-1">
            {LINKS.map(({ to, label, end }) => (
              <NavLink key={to} to={to} end={end} className={linkClass}>{label}</NavLink>
            ))}
          </nav>
          <NavLink to="/beamer"
            className="px-3 py-1.5 font-gaming text-xs tracking-widest uppercase border border-zinc-700 text-zinc-500 hover:border-sky-400/50 hover:text-sky-400 rounded-lg transition-colors">
            ⬛ Beamer
          </NavLink>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-8 py-8">
        <Outlet />
      </main>
    </div>
  )
}
