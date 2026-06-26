import { useEffect, useState, useCallback } from 'react'
import {
  collection, onSnapshot, addDoc, updateDoc,
  doc, serverTimestamp, orderBy, query,
} from 'firebase/firestore'
import { db } from '../firebase'
import { createBracket, toggleWinner, getChampion } from '../engine/bracket'

export function useTournaments() {
  const [tournaments, setTournaments] = useState([])
  const [loading, setLoading]         = useState(true)
  const [error, setError]             = useState(null)

  useEffect(() => {
    const q = query(collection(db, 'tournaments'), orderBy('date', 'desc'))
    const unsub = onSnapshot(
      q,
      snap => {
        setTournaments(snap.docs.map(d => ({ id: d.id, ...d.data() })))
        setLoading(false)
      },
      err => { setError(err.message); setLoading(false) },
    )
    return unsub
  }, [])

  // participants: [{id, name, clan}]
  const createTournament = useCallback(async (gameName, format, participants) => {
    const base = {
      gameName, format, status: 'active',
      participants,
      date: serverTimestamp(),
    }
    if (format === 'ffa') {
      base.ranking = participants.map(p => p.id)
    } else {
      base.bracket = createBracket(participants)
    }
    const ref = await addDoc(collection(db, 'tournaments'), base)
    return ref
  }, [])

  const recordToggle = useCallback(async (tournament, roundIdx, matchIdx, playerId) => {
    const updatedBracket = toggleWinner(tournament.bracket, roundIdx, matchIdx, playerId)
    const champion = getChampion(updatedBracket)
    await updateDoc(doc(db, 'tournaments', tournament.id), {
      bracket: updatedBracket,
      ...(champion ? { pendingChampion: champion } : { pendingChampion: null }),
    })
  }, [])

  const updateFFARanking = useCallback(async (tournamentId, ranking) => {
    await updateDoc(doc(db, 'tournaments', tournamentId), { ranking })
  }, [])

  const finishTournament = useCallback(async (tournament) => {
    const champion = tournament.format === 'ffa'
      ? tournament.ranking?.[0] ?? null
      : getChampion(tournament.bracket)
    await updateDoc(doc(db, 'tournaments', tournament.id), {
      status: 'done',
      champion,
    })
  }, [])

  const deleteTournament = useCallback(async (tournamentId) => {
    await updateDoc(doc(db, 'tournaments', tournamentId), { status: 'deleted' })
  }, [])

  const visibleTournaments = tournaments.filter(t => t.status !== 'deleted')

  return {
    tournaments: visibleTournaments,
    loading,
    error,
    createTournament,
    recordToggle,
    updateFFARanking,
    finishTournament,
    deleteTournament,
  }
}
