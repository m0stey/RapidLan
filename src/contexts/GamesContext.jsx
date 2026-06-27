import { createContext, useContext } from 'react'
import { useGames as useGamesHook } from '../hooks/useGames'
import { GAMES } from '../config'

const GamesContext = createContext({
  games: GAMES,
  loading: true,
  addGame: async () => {},
  removeGame: async () => {},
})

export function GamesProvider({ children }) {
  const value = useGamesHook()
  return <GamesContext.Provider value={value}>{children}</GamesContext.Provider>
}

export function useGames() {
  return useContext(GamesContext)
}
