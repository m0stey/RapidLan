import { useEffect, useState, useCallback } from 'react'
import { doc, onSnapshot, setDoc } from 'firebase/firestore'
import { db } from '../firebase'
import { DEFAULT_SCORING } from '../config'

function mergeScoring(data) {
  const rawFfa = data.ffa ?? DEFAULT_SCORING.ffa
  // Ensure ffa always has 6 slots so settings page renders correctly
  const ffa = Array.from({ length: 6 }, (_, i) => rawFfa[i] ?? DEFAULT_SCORING.ffa[i] ?? DEFAULT_SCORING.ffaDefault)
  return {
    ...DEFAULT_SCORING,
    ...data,
    bracket:          { ...DEFAULT_SCORING.bracket, ...(data.bracket ?? {}) },
    ffa,
    ffaDefault:       data.ffaDefault ?? DEFAULT_SCORING.ffaDefault,
    matchWinBonus:    data.matchWinBonus ?? DEFAULT_SCORING.matchWinBonus,
    gameMultipliers:  { ...DEFAULT_SCORING.gameMultipliers, ...(data.gameMultipliers ?? {}) },
  }
}

export function useSettings() {
  const [scoring, setScoring] = useState(DEFAULT_SCORING)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'settings', 'scoring'), snap => {
      setScoring(snap.exists() ? mergeScoring(snap.data()) : DEFAULT_SCORING)
      setLoading(false)
    })
    return unsub
  }, [])

  const saveScoring = useCallback(async (newScoring) => {
    await setDoc(doc(db, 'settings', 'scoring'), newScoring)
  }, [])

  return { scoring, loading, saveScoring }
}
