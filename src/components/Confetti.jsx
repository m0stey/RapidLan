import { useMemo } from 'react'

export default function Confetti({ colors }) {
  const pieces = useMemo(() => Array.from({ length: 80 }, (_, i) => ({
    id: i,
    left:  Math.random() * 100,
    delay: Math.random() * 0.6,
    dur:   1.6 + Math.random() * 1.6,
    size:  6 + Math.random() * 8,
    color: colors[i % colors.length],
    rot:   Math.random() * 360,
    drift: (Math.random() - 0.5) * 120,
  })), [colors])

  return (
    <>
      <style>{`
        @keyframes confetti-fall {
          to { transform: translate(var(--drift), 105vh) rotate(540deg); opacity: 0.8; }
        }
      `}</style>
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-10">
        {pieces.map(p => (
          <span
            key={p.id}
            style={{
              position: 'absolute',
              top: '-20px',
              left: `${p.left}%`,
              width: p.size,
              height: p.size * 0.6,
              background: p.color,
              borderRadius: 1,
              transform: `rotate(${p.rot}deg)`,
              animation: `confetti-fall ${p.dur}s ${p.delay}s linear forwards`,
              '--drift': `${p.drift}px`,
            }}
          />
        ))}
      </div>
    </>
  )
}
