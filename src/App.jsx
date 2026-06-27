import { Routes, Route } from 'react-router-dom'
import { SettingsProvider } from './contexts/SettingsContext'
import { GamesProvider } from './contexts/GamesContext'
import Layout from './components/Layout'
import Home from './pages/Home'
import TournamentPage from './pages/TournamentPage'
import PlayersPage from './pages/PlayersPage'
import PlayerProfilePage from './pages/PlayerProfilePage'
import HistoryPage from './pages/HistoryPage'
import RosterPage from './pages/RosterPage'
import SettingsPage from './pages/SettingsPage'
import BeamerPage from './pages/BeamerPage'
import CoinsPage from './pages/CoinsPage'

export default function App() {
  return (
    <SettingsProvider>
    <GamesProvider>
      <Routes>
        <Route path="/beamer" element={<BeamerPage />} />
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="tournament" element={<TournamentPage />} />
          <Route path="tournament/:id" element={<TournamentPage />} />
          <Route path="players" element={<PlayersPage />} />
          <Route path="players/:id" element={<PlayerProfilePage />} />
          <Route path="history" element={<HistoryPage />} />
          <Route path="roster" element={<RosterPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="coins" element={<CoinsPage />} />
        </Route>
      </Routes>
    </GamesProvider>
    </SettingsProvider>
  )
}
