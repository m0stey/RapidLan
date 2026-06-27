import { useEffect, useState, useCallback } from 'react'
import {
  collection, onSnapshot, addDoc, updateDoc, setDoc,
  doc, serverTimestamp, orderBy, query, increment,
} from 'firebase/firestore'
import { db } from '../firebase'
import { createBracket, toggleWinner, getChampion } from '../engine/bracket'

// Firestore forbids nested arrays, so bracket.rounds ([[…],[…]]) is stored as
// a map {"0":[…],"1":[…]} and restored to an array-of-arrays on read.
function serializeBracket(bracket) {
  const rounds = {}
  bracket.rounds.forEach((round, i) => { rounds[String(i)] = round })
  return { ...bracket, rounds }
}

function deserializeBracket(bracket) {
  if (!bracket) return bracket
  const rounds = Object.keys(bracket.rounds)
    .sort((a, b) => Number(a) - Number(b))
    .map(k => bracket.rounds[k])
  return { ...bracket, rounds }
}

export function useTournaments() {
  const [tournaments, setTournaments] = useState([])
  const [loading, setLoading]         = useState(true)
  const [error, setError]             = useState(null)

  useEffect(() => {
    const q = query(collection(db, 'tournaments'), orderBy('date', 'desc'))
    const unsub = onSnapshot(
      q,
      snap => {
        setTournaments(snap.docs.map(d => {
          const data = d.data()
          if (data.bracket) data.bracket = deserializeBracket(data.bracket)
          return { id: d.id, ...data }
        }))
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
      base.bracket = serializeBracket(createBracket(participants))
    }
    const ref = await addDoc(collection(db, 'tournaments'), base)
    return ref
  }, [])

  const recordToggle = useCallback(async (tournament, roundIdx, matchIdx, playerId) => {
    const updatedBracket = toggleWinner(tournament.bracket, roundIdx, matchIdx, playerId)
    const champion = getChampion(updatedBracket)
    await updateDoc(doc(db, 'tournaments', tournament.id), {
      bracket: serializeBracket(updatedBracket),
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
      completedAt: serverTimestamp(),
    })
  }, [])

  const deleteTournament = useCallback(async (tournamentId) => {
    await updateDoc(doc(db, 'tournaments', tournamentId), { status: 'deleted' })
  }, [])

  const voteSalz = useCallback(async (tournamentId) => {
    await updateDoc(doc(db, 'tournaments', tournamentId), { saltyVotes: increment(1) })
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
    voteSalz,
  }
}

// drinks[playerId] = { koffein: N, promille: N } stored in settings/drinks
export function useDrinks() {
  const [drinks, setDrinks] = useState({})

  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'settings', 'drinks'), snap => {
      setDrinks(snap.exists() ? snap.data() : {})
    })
    return unsub
  }, [])

  const addDrink = useCallback(async (playerId, type) => {
    await setDoc(doc(db, 'settings', 'drinks'), { [playerId]: { [type]: increment(1) } }, { merge: true })
  }, [])

  const resetPlayer = useCallback(async (playerId) => {
    await setDoc(doc(db, 'settings', 'drinks'), { [playerId]: { koffein: 0, promille: 0 } }, { merge: true })
  }, [])

  const resetAll = useCallback(async (playerIds) => {
    const data = Object.fromEntries(playerIds.map(id => [id, { koffein: 0, promille: 0 }]))
    await setDoc(doc(db, 'settings', 'drinks'), data, { merge: true })
  }, [])

  return { drinks, addDrink, resetPlayer, resetAll }
}
