import { createContext, useContext } from 'react'
import { useSettings } from '../hooks/useSettings'
import { DEFAULT_SCORING } from '../config'

const Ctx = createContext({ scoring: DEFAULT_SCORING, loading: false, saveScoring: async () => {} })

export function SettingsProvider({ children }) {
  const val = useSettings()
  return <Ctx.Provider value={val}>{children}</Ctx.Provider>
}

export function useScoring() {
  return useContext(Ctx)
}
