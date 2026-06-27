import { useEffect, useState, useCallback } from 'react'
import { collection, onSnapshot, addDoc, query, orderBy, limitToLast, serverTimestamp } from 'firebase/firestore'
import { db } from '../firebase'

export function useChat(tournamentId) {
  const [messages, setMessages] = useState([])

  useEffect(() => {
    if (!tournamentId) return
    const q = query(
      collection(db, 'chats', tournamentId, 'messages'),
      orderBy('timestamp', 'asc'),
      limitToLast(40),
    )
    const unsub = onSnapshot(q, snap => {
      setMessages(snap.docs.map(d => ({ id: d.id, ...d.data() })))
    })
    return unsub
  }, [tournamentId])

  const sendMessage = useCallback(async (senderName, clan, text) => {
    if (!text.trim()) return
    await addDoc(collection(db, 'chats', tournamentId, 'messages'), {
      senderName,
      clan,
      text: text.trim(),
      timestamp: serverTimestamp(),
    })
  }, [tournamentId])

  return { messages, sendMessage }
}
