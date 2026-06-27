import { useState, useEffect } from 'react'
import { doc, onSnapshot, setDoc } from 'firebase/firestore'
import { db } from '../firebase'
import { GAMES as DEFAULT_GAMES } from '../config'

export function useGames() {
  const [games, setGames]     = useState(DEFAULT_GAMES)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const ref = doc(db, 'settings', 'games')
    return onSnapshot(ref, snap => {
      if (snap.exists()) {
        setGames(snap.data().list ?? DEFAULT_GAMES)
      } else {
        setDoc(ref, { list: DEFAULT_GAMES })
        setGames(DEFAULT_GAMES)
      }
      setLoading(false)
    })
  }, [])

  async function addGame(game) {
    const ref = doc(db, 'settings', 'games')
    await setDoc(ref, { list: [...games, game] })
  }

  async function removeGame(name) {
    const ref = doc(db, 'settings', 'games')
    await setDoc(ref, { list: games.filter(g => g.name !== name) })
  }

  return { games, loading, addGame, removeGame }
}
