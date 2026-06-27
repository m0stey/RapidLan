import { useEffect, useState, useCallback } from 'react'
import {
  collection, onSnapshot, addDoc, updateDoc, setDoc,
  doc, serverTimestamp, query, increment,
} from 'firebase/firestore'
import { db } from '../firebase'
import { PLAYERS } from '../config'

const DEFAULT_BALANCE = 100

export function useCoins() {
  const [balances, setBalances] = useState({})
  const [bets, setBets]         = useState([])

  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'settings', 'coins'), snap => {
      setBalances(snap.exists() ? snap.data() : {})
    })
    return unsub
  }, [])

  useEffect(() => {
    const unsub = onSnapshot(query(collection(db, 'bets')), snap => {
      setBets(snap.docs.map(d => ({ id: d.id, ...d.data() })))
    })
    return unsub
  }, [])

  const getBalance = useCallback((playerId) => {
    return balances[playerId] ?? DEFAULT_BALANCE
  }, [balances])

  const getPlayerBet = useCallback((playerId, tournamentId) => {
    return bets.find(b => b.playerId === playerId && b.tournamentId === tournamentId && b.status === 'open') ?? null
  }, [bets])

  const placeBet = useCallback(async (playerId, tournamentId, side, amount) => {
    const balance = balances[playerId] ?? DEFAULT_BALANCE
    if (balance < amount) throw new Error('Nicht genug Velen-Coins.')
    const existing = bets.find(b => b.playerId === playerId && b.tournamentId === tournamentId && b.status === 'open')
    if (existing) throw new Error('Du hast für dieses Turnier bereits gewettet.')
    await addDoc(collection(db, 'bets'), {
      playerId,
      tournamentId,
      side,
      amount,
      status: 'open',
      createdAt: serverTimestamp(),
    })
    await setDoc(doc(db, 'settings', 'coins'), { [playerId]: increment(-amount) }, { merge: true })
  }, [balances, bets])

  const settleBets = useCallback(async (tournament) => {
    const openBets = bets.filter(b => b.tournamentId === tournament.id && b.status === 'open')
    if (openBets.length === 0) return

    const winnerId = tournament.format === 'ffa'
      ? tournament.ranking?.[0] ?? null
      : tournament.champion ?? null

    if (!winnerId) return

    const winnerPlayer = PLAYERS.find(p => p.id === winnerId)
    const winnerClan   = winnerPlayer?.clan ?? null

    for (const bet of openBets) {
      const won = bet.side === winnerId || (winnerClan && bet.side === winnerClan)
      await updateDoc(doc(db, 'bets', bet.id), { status: won ? 'won' : 'lost' })
      if (won) {
        await setDoc(doc(db, 'settings', 'coins'), { [bet.playerId]: increment(bet.amount * 2) }, { merge: true })
      }
    }
  }, [bets])

  const giveCoinsTo = useCallback(async (playerId, amount) => {
    const current = balances[playerId] ?? DEFAULT_BALANCE
    await setDoc(doc(db, 'settings', 'coins'), { [playerId]: current + amount }, { merge: true })
  }, [balances])

  return { balances, bets, placeBet, settleBets, getBalance, getPlayerBet, giveCoinsTo }
}
