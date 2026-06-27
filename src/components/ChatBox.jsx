import { useRef, useEffect, useState } from 'react'
import { PLAYERS, CLANS } from '../config'
import { useChat } from '../hooks/useChat'

const PRESETS = ['gg', 'Bot 🤖', 'Salt 🧂', 'Rematch?', 'CARRY 💪']

export default function ChatBox({ tournamentId }) {
  const { messages, sendMessage } = useChat(tournamentId)
  const [open, setOpen]           = useState(false)
  const [sender, setSender]       = useState(() => localStorage.getItem('chatSender') ?? PLAYERS[0].id)
  const [text, setText]           = useState('')
  const bottomRef                 = useRef(null)

  useEffect(() => {
    if (open) bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, open])

  function handleSend(msg) {
    const t = msg ?? text
    if (!t.trim()) return
    const player = PLAYERS.find(p => p.id === sender)
    sendMessage(sender, player?.clan ?? '', t.trim())
    if (!msg) setText('')
  }

  function handleKey(e) {
    if (e.key === 'Enter') handleSend()
  }

  function changeSender(id) {
    setSender(id)
    localStorage.setItem('chatSender', id)
  }

  return (
    <div className="bg-surface border border-border rounded-xl p-4 space-y-3">
      <button
        onClick={() => setOpen(v => !v)}
        className="w-full flex items-center justify-between text-left"
      >
        <span className="font-gaming text-xs text-zinc-400 uppercase tracking-widest">
          💬 Trash-Talk Shoutbox
        </span>
        <span className="text-zinc-600 text-xs">{open ? '▲' : '▼'}</span>
      </button>

      {open && (
        <div className="space-y-3">
          <div
            className="max-h-48 overflow-y-auto space-y-1 pr-1"
            style={{ scrollbarWidth: 'thin' }}
          >
            {messages.length === 0 && (
              <div className="text-zinc-700 text-xs text-center py-4">Noch niemand da. Sei der Erste!</div>
            )}
            {messages.map(m => {
              const clanColor = CLANS[m.clan]?.color ?? '#71717a'
              return (
                <div key={m.id} className="text-sm text-zinc-300 leading-snug">
                  <span className="font-gaming text-xs mr-1" style={{ color: clanColor }}>
                    [{m.clan || '?'}]
                  </span>
                  <span className="font-semibold text-zinc-200">{m.senderName}:</span>{' '}
                  <span>{m.text}</span>
                </div>
              )
            })}
            <div ref={bottomRef} />
          </div>

          <div className="flex flex-wrap gap-1">
            {PRESETS.map(p => (
              <button
                key={p}
                onClick={() => handleSend(p)}
                className="px-2 py-1 text-xs bg-zinc-800 hover:bg-zinc-700 border border-border rounded text-zinc-400 hover:text-zinc-200 transition-colors"
              >
                {p}
              </button>
            ))}
          </div>

          <div className="flex gap-2">
            <select
              value={sender}
              onChange={e => changeSender(e.target.value)}
              className="bg-card border border-border rounded px-2 py-1.5 text-xs text-zinc-300 font-semibold"
            >
              {PLAYERS.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
            <input
              type="text"
              value={text}
              onChange={e => setText(e.target.value)}
              onKeyDown={handleKey}
              placeholder="Schreib was..."
              maxLength={120}
              className="flex-1 bg-card border border-border rounded px-3 py-1.5 text-sm text-zinc-200 placeholder-zinc-700 focus:outline-none focus:border-zinc-500"
            />
            <button
              onClick={() => handleSend()}
              className="px-4 py-1.5 bg-zinc-700 hover:bg-zinc-600 text-zinc-200 text-xs font-gaming tracking-widest rounded transition-colors"
            >
              SEND
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
