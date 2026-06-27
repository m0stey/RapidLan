import { useEffect, useRef, useState } from 'react'

const easeOut = t => 1 - Math.pow(1 - t, 3)

// Animates a number from its previous value to `target` whenever target changes.
// Used for score/stat readouts so figures "roll" into place like a scoreboard.
export function useCountUp(target, { duration = 900, enabled = true } = {}) {
  const safeTarget = Number.isFinite(target) ? target : 0
  const [value, setValue] = useState(enabled ? 0 : safeTarget)
  const fromRef = useRef(enabled ? 0 : safeTarget)
  const rafRef  = useRef(null)

  useEffect(() => {
    if (!enabled) { setValue(safeTarget); return }

    const from  = fromRef.current
    const delta = safeTarget - from
    if (delta === 0) { setValue(safeTarget); return }

    const start = performance.now()
    const tick = now => {
      const t = Math.min((now - start) / duration, 1)
      setValue(Math.round(from + delta * easeOut(t)))
      if (t < 1) rafRef.current = requestAnimationFrame(tick)
      else fromRef.current = safeTarget
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [safeTarget, duration, enabled])

  return value
}
