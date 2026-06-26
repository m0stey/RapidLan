function nextPow2(n) {
  let p = 1
  while (p < n) p *= 2
  return Math.max(2, p)
}

// Proper seeding: top seeds go on opposite sides of the bracket
function seedOrder(size) {
  const rounds = Math.log2(size)
  let pls = [1, 2]
  for (let r = 1; r < rounds; r++) {
    const sum = pls.length * 2 + 1
    const out = []
    for (const p of pls) { out.push(p); out.push(sum - p) }
    pls = out
  }
  return pls
}

export function createBracket(participants) {
  const N = participants.length
  const size = nextPow2(N)
  const order = seedOrder(size)
  const seated = order.map(s => (s - 1 < N ? participants[s - 1] : null))

  const r0 = []
  for (let i = 0; i < size / 2; i++) {
    const a = seated[2 * i]
    const b = seated[2 * i + 1]
    r0.push({ a: a?.id ?? null, b: b?.id ?? null, winner: null })
  }

  const rounds = [r0]
  let count = size / 2
  while (count > 1) {
    count = count / 2
    rounds.push(Array.from({ length: count }, () => ({ a: null, b: null, winner: null })))
  }

  const bracket = { size, rounds }
  recompute(bracket)
  return bracket
}

// Recalculate all rounds from scratch — allows changing/undoing winners
export function recompute(bracket) {
  const { rounds } = bracket

  for (const m of rounds[0]) {
    if (m.a && !m.b)  m.winner = m.a
    else if (m.b && !m.a) m.winner = m.b
    else if (!m.a && !m.b) m.winner = null
    else if (m.winner !== m.a && m.winner !== m.b) m.winner = null
  }

  for (let r = 1; r < rounds.length; r++) {
    for (let i = 0; i < rounds[r].length; i++) {
      const m  = rounds[r][i]
      m.a = rounds[r - 1][2 * i].winner ?? null
      m.b = rounds[r - 1][2 * i + 1]?.winner ?? null
      if (m.a && m.b) {
        if (m.winner !== m.a && m.winner !== m.b) m.winner = null
      } else {
        m.winner = null
      }
    }
  }
}

// Toggle: clicking the current winner removes them; clicking the other picks them
export function toggleWinner(bracket, roundIdx, matchIdx, playerId) {
  const br = JSON.parse(JSON.stringify(bracket))
  const m  = br.rounds[roundIdx][matchIdx]
  m.winner = m.winner === playerId ? null : playerId
  recompute(br)
  return br
}

export function getChampion(bracket) {
  if (!bracket?.rounds?.length) return null
  return bracket.rounds[bracket.rounds.length - 1][0]?.winner ?? null
}

export function roundLabel(roundIdx, totalRounds) {
  const rem = totalRounds - roundIdx
  if (rem === 1) return 'Finale'
  if (rem === 2) return 'Halbfinale'
  if (rem === 3) return 'Viertelfinale'
  return `Runde ${roundIdx + 1}`
}
