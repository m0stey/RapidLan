import { getPlayer, CLANS } from '../config'

function Slot({ pid, isWinner, isBye, canClick, onClick }) {
  if (isBye) {
    return <div className="px-4 py-2.5 text-zinc-700 text-sm italic select-none">— Freilos —</div>
  }

  const player = pid ? getPlayer(pid) : null
  const clan   = player ? CLANS[player.clan] : null
  const done   = isWinner !== undefined // match has a result

  return (
    <button
      onClick={onClick}
      disabled={!canClick}
      className={`w-full px-4 py-2.5 text-left flex items-center justify-between gap-2 transition-all
        ${canClick ? 'hover:bg-white/5 cursor-pointer' : 'cursor-default'}
        ${isWinner ? 'bg-white/8' : ''}
        ${done && !isWinner && pid ? 'opacity-40' : ''}
      `}
    >
      <div className="flex items-center gap-2 min-w-0">
        {clan && <span className="w-1.5 h-1.5 rounded-sm shrink-0" style={{ background: clan.color }} />}
        <span className={`font-semibold text-sm truncate ${pid ? 'text-zinc-100' : 'text-zinc-600'}`}>
          {player?.name ?? (pid ?? 'TBD')}
        </span>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        {isWinner && <span className="text-yellow-400 text-xs">👑</span>}
        {clan && <span className="text-xs font-gaming opacity-50" style={{ color: clan.color }}>[{clan.tag}]</span>}
      </div>
    </button>
  )
}

export default function MatchCard({ match, roundIdx, matchIdx, onToggle, isEditable }) {
  const { a, b, winner } = match
  const isDone  = !!winner
  const canEdit = isEditable && !!a && !!b

  return (
    <div className={`bg-surface border rounded-lg overflow-hidden min-w-[200px] transition-colors
      ${canEdit ? 'border-border hover:border-zinc-500' : 'border-zinc-800'}
    `}>
      <Slot
        pid={a}
        isWinner={isDone ? winner === a : undefined}
        isBye={a === null && b !== null}
        canClick={canEdit}
        onClick={() => canEdit && onToggle(roundIdx, matchIdx, a)}
      />
      <div className="border-t border-border/50" />
      <Slot
        pid={b}
        isWinner={isDone ? winner === b : undefined}
        isBye={b === null && a !== null}
        canClick={canEdit}
        onClick={() => canEdit && onToggle(roundIdx, matchIdx, b)}
      />
    </div>
  )
}
