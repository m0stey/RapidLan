import { useEffect, useState, useCallback } from 'react'
import { doc, onSnapshot, setDoc } from 'firebase/firestore'
import { db } from '../firebase'

export function useMvpVoting(tournamentId) {
  const [raw, setRaw] = useState({})

  useEffect(() => {
    if (!tournamentId) return
    const unsub = onSnapshot(doc(db, 'mvpVotes', tournamentId), snap => {
      setRaw(snap.exists() ? snap.data() : {})
    })
    return unsub
  }, [tournamentId])

  const votes = Object.values(raw).reduce((acc, votedFor) => {
    acc[votedFor] = (acc[votedFor] ?? 0) + 1
    return acc
  }, {})

  const castVote = useCallback(async (voterId, votedForId) => {
    await setDoc(doc(db, 'mvpVotes', tournamentId), { [voterId]: votedForId }, { merge: true })
  }, [tournamentId])

  const myVote = (voterId) => raw[voterId] ?? null

  return { votes, castVote, myVote }
}
