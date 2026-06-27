import { useEffect, useRef, useState } from 'react'
import MatchCard from './MatchCard'
import Confetti from './Confetti'
import { roundLabel, getChampion } from '../engine/bracket'
import { getPlayer, CLANS } from '../config'

export default function BracketView({ tournament, onToggle, onFinish, nemesisPairs }) {
  const { bracket, status, participants } = tournament
  const { rounds } = bracket
  const champion = getChampion(bracket)
  const partById = Object.fromEntries(participants.map(p => [p.id, p]))

  const [showConfetti, setShowConfetti] = useState(false)
  const prevChampRef = useRef(null)

  useEffect(() => {
    if (champion && champion !== prevChampRef.current) {
      setShowConfetti(true)
      prevChampRef.current = champion
      const t = setTimeout(() => setShowConfetti(false), 3500)
      return () => clearTimeout(t)
    }
  }, [champion])

  const confettiColors = [CLANS.KKK.color, CLANS.AE.color, '#f5c542', '#ffffff']

  return (
    <div className="space-y-5 relative">
      {showConfetti && <Confetti colors={confettiColors} />}

      {champion && (
        <div className="border border-yellow-500/30 bg-yellow-500/5 rounded-xl p-5 flex items-center gap-4 relative z-20">
          <span className="text-2xl">👑</span>
          <div>
            <div className="text-yellow-400 font-gaming text-xl font-black tracking-widest">
              CHAMPION: {partById[champion]?.name ?? champion}
            </div>
            {partById[champion]?.memberIds ? (
              <div className="text-xs text-zinc-400 mt-0.5">
                {partById[champion].memberIds.map(id => getPlayer(id)?.name ?? id).join(', ')}
              </div>
            ) : partById[champion]?.clan && (
              <div className="text-xs mt-0.5" style={{ color: CLANS[partById[champion].clan]?.color }}>
                {CLANS[partById[champion].clan]?.name}
              </div>
            )}
          </div>
          {status === 'active' && onFinish && (
            <button
              onClick={onFinish}
              className="ml-auto px-5 py-2.5 bg-yellow-500/20 border border-yellow-500/40 hover:bg-yellow-500/30 text-yellow-400 font-gaming text-xs tracking-widest rounded-lg transition-colors"
            >
              ✓ ABSCHLIESSEN
            </button>
          )}
        </div>
      )}

      <div className="flex gap-8 overflow-x-auto pb-4 items-start">
        {rounds.map((round, rIdx) => (
          <div key={rIdx} className="flex flex-col min-w-fit">
            <div className={`text-center text-xs font-gaming tracking-widest uppercase mb-4
              ${rIdx === rounds.length - 1 ? 'text-yellow-500' : 'text-zinc-600'}
            `}>
              {roundLabel(rIdx, rounds.length)}
            </div>
            <div
              className="flex flex-col"
              style={{ gap: `${Math.pow(2, rIdx) * 0.75}rem` }}
            >
              {round.map((match, mIdx) => (
                <MatchCard
                  key={`${rIdx}-${mIdx}`}
                  match={match}
                  roundIdx={rIdx}
                  matchIdx={mIdx}
                  onToggle={onToggle}
                  isEditable={status === 'active'}
                  partById={partById}
                  nemesisPairs={nemesisPairs}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
