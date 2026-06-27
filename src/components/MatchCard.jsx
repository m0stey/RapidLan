import { getPlayer, CLANS } from '../config'

function Slot({ pid, isWinner, isBye, canClick, onClick, partById }) {
  if (isBye) {
    return <div className="px-4 py-2.5 text-muted-foreground text-sm italic select-none">— Freilos —</div>
  }

  const part   = pid ? (partById?.[pid] ?? null) : null
  const isTeam = part?.memberIds != null
  const player = (!isTeam && pid) ? getPlayer(pid) : null
  const clan   = player ? CLANS[player.clan] : null
  const done   = isWinner !== undefined

  const displayName = isTeam
    ? (part.name ?? pid)
    : (player?.name ?? (pid ?? 'TBD'))

  const memberLine = isTeam && part.memberIds?.length > 0
    ? part.memberIds.map(id => getPlayer(id)?.name ?? id).join(', ')
    : null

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
        <div className="min-w-0">
          <div className={`font-semibold text-sm truncate ${pid ? 'text-foreground' : 'text-muted-foreground'}`}>
            {displayName}
          </div>
          {memberLine && (
            <div className="text-xs text-muted-foreground truncate">{memberLine}</div>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        {isWinner && <span className="text-primary text-xs">👑</span>}
        {clan && <span className="text-xs font-display opacity-50" style={{ color: clan.color }}>[{clan.tag}]</span>}
      </div>
    </button>
  )
}

export default function MatchCard({ match, roundIdx, matchIdx, onToggle, isEditable, partById, nemesisPairs }) {
  const { a, b, winner } = match
  const isDone  = !!winner
  const canEdit = isEditable && !!a && !!b
  const isNemesisMatch = nemesisPairs && a && b &&
    (nemesisPairs.has(`${a}-${b}`) || nemesisPairs.has(`${b}-${a}`))

  return (
    <div className={`bg-surface border rounded-lg overflow-hidden min-w-[200px] transition-colors
      ${isNemesisMatch ? 'border-danger/60' : canEdit ? 'border-border hover:border-border-strong' : 'border-border'}
    `}>
      {isNemesisMatch && (
        <div className="px-3 py-1 bg-danger/10 border-b border-danger/30 text-danger text-[10px] font-display tracking-widest text-center">
          ⚔️ ANGSTGEGNER-MATCH
        </div>
      )}
      <Slot
        pid={a}
        isWinner={isDone ? winner === a : undefined}
        isBye={a === null && b !== null}
        canClick={canEdit}
        onClick={() => canEdit && onToggle(roundIdx, matchIdx, a)}
        partById={partById}
      />
      <div className="border-t border-border/50" />
      <Slot
        pid={b}
        isWinner={isDone ? winner === b : undefined}
        isBye={b === null && a !== null}
        canClick={canEdit}
        onClick={() => canEdit && onToggle(roundIdx, matchIdx, b)}
        partById={partById}
      />
    </div>
  )
}
