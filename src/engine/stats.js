import { PLAYERS, GAMES as DEFAULT_GAMES, DEFAULT_SCORING } from '../config'

function bracketPlacements(t, scoring) {
  const { rounds } = t.bracket
  const R = rounds.length
  const out = {}

  for (const p of t.participants) out[p.id] = scoring.bracket.participant

  const finalMatch = rounds[R - 1][0]
  const champ = finalMatch.winner
  if (champ) out[champ] = scoring.bracket.champion

  const finalist = champ ? (finalMatch.a === champ ? finalMatch.b : finalMatch.a) : null
  if (finalist) out[finalist] = scoring.bracket.finalist

  if (R >= 2) {
    for (const m of rounds[R - 2]) {
      if (m.winner) {
        const loser = m.a === m.winner ? m.b : m.a
        if (loser && (out[loser] ?? 0) < scoring.bracket.semifinal) {
          out[loser] = scoring.bracket.semifinal
        }
      }
    }
  }
  return out
}

function ffaPlacements(t, scoring) {
  const out = {}
  t.ranking.forEach((pid, i) => {
    out[pid] = scoring.ffa[i] ?? scoring.ffaDefault
  })
  return out
}

function getMultiplier(gameName, scoring, games) {
  const game = games.find(g => g.name === gameName)
  if (!game) return 1
  return scoring.gameMultipliers?.[game.type] ?? 1
}

function bracketChampionId(bracket) {
  if (!bracket?.rounds?.length) return null
  return bracket.rounds[bracket.rounds.length - 1][0]?.winner ?? null
}

export function deriveStats(tournaments = [], scoring = DEFAULT_SCORING, games = DEFAULT_GAMES) {
  const base = {}
  PLAYERS.forEach(p => {
    base[p.id] = {
      id: p.id, name: p.name, clan: p.clan,
      played: 0, won: 0, finals: 0, points: 0,
      matchWins: 0, matchLosses: 0, winRate: 0,
      perGame: {}, bestGame: null,
    }
  })

  // h2h[winner][loser] = { wins, losses } — from winner's perspective
  const h2h = {}
  const recordH2H = (winnerId, loserId) => {
    h2h[winnerId] = h2h[winnerId] ?? {}
    h2h[winnerId][loserId] = h2h[winnerId][loserId] ?? { wins: 0, losses: 0 }
    h2h[winnerId][loserId].wins++

    h2h[loserId] = h2h[loserId] ?? {}
    h2h[loserId][winnerId] = h2h[loserId][winnerId] ?? { wins: 0, losses: 0 }
    h2h[loserId][winnerId].losses++
  }

  const gameKings = {}
  const done = tournaments.filter(t => t.status === 'done')

  for (const t of done) {
    const pl         = t.format === 'ffa' ? ffaPlacements(t, scoring) : bracketPlacements(t, scoring)
    const multiplier = getMultiplier(t.gameName, scoring, games)
    const champId    = t.format === 'ffa'
      ? (t.ranking?.[0] ?? null)
      : bracketChampionId(t.bracket)

    let finalistId = null
    if (t.format !== 'ffa' && t.bracket) {
      const fm = t.bracket.rounds[t.bracket.rounds.length - 1][0]
      finalistId = fm.winner ? (fm.a === fm.winner ? fm.b : fm.a) : null
    } else if (t.format === 'ffa') {
      finalistId = t.ranking?.[1] ?? null
    }

    for (const part of t.participants) {
      const s = base[part.id]
      if (!s) continue
      s.played++
      const rawPts = pl[part.id] ?? scoring.bracket.participant
      s.points += Math.round(rawPts * multiplier)
      if (part.id === champId) {
        s.won++
        s.perGame[t.gameName] = (s.perGame[t.gameName] ?? 0) + 1
      }
      if (part.id === champId || part.id === finalistId) s.finals++
    }

    // Match-level stats + H2H tracking
    if (t.format !== 'ffa' && t.bracket) {
      t.bracket.rounds.forEach(round => {
        round.forEach(m => {
          if (!m.winner || !m.a || !m.b) return // skip byes
          const loser = m.a === m.winner ? m.b : m.a
          if (base[m.winner]) {
            base[m.winner].matchWins++
            if (scoring.matchWinBonus > 0) base[m.winner].points += scoring.matchWinBonus
          }
          if (base[loser]) base[loser].matchLosses++
          recordH2H(m.winner, loser)
        })
      })
    }

    if (champId) {
      gameKings[t.gameName] = gameKings[t.gameName] ?? {}
      gameKings[t.gameName][champId] = (gameKings[t.gameName][champId] ?? 0) + 1
    }
  }

  const players = Object.values(base).map(s => {
    const total = s.matchWins + s.matchLosses
    s.winRate = total > 0 ? Math.round((s.matchWins / total) * 100) : 0
    let bestGame = null, bestWins = -1
    Object.entries(s.perGame).forEach(([game, wins]) => {
      if (wins > bestWins) { bestGame = game; bestWins = wins }
    })
    s.bestGame = bestGame
    return s
  })

  const kings = {}
  for (const [game, byPlayer] of Object.entries(gameKings)) {
    let best = null, bestN = 0
    for (const [pid, n] of Object.entries(byPlayer)) {
      if (n > bestN) { bestN = n; best = pid }
    }
    if (best && base[best]) {
      kings[game] = { name: base[best].name, clan: base[best].clan, wins: bestN }
    }
  }

  return { players, kings, h2h }
}

// Returns the opponent this player loses to most (min. 2 encounters)
export function deriveAngstgegner(playerId, h2h, players) {
  const opponents = h2h[playerId] ?? {}
  let worst = null, worstLossRate = -1, worstTotal = 0
  for (const [oppId, { wins, losses }] of Object.entries(opponents)) {
    const total = wins + losses
    if (total < 2) continue
    const lossRate = losses / total
    if (lossRate > worstLossRate || (lossRate === worstLossRate && total > worstTotal)) {
      worst = oppId; worstLossRate = lossRate; worstTotal = total
    }
  }
  if (!worst) return null
  const opp = players.find(p => p.id === worst)
  if (!opp) return null
  return {
    id: worst,
    name: opp.name,
    clan: opp.clan,
    playerWins: opponents[worst].wins,
    oppWins: opponents[worst].losses,
    total: worstTotal,
  }
}

// Returns the opponent this player has faced the most (= Ewiger Rivale)
export function deriveRival(playerId, h2h, players) {
  const opponents = h2h[playerId] ?? {}
  let best = null, mostMatches = 0
  for (const [oppId, { wins, losses }] of Object.entries(opponents)) {
    const total = wins + losses
    if (total > mostMatches) { best = oppId; mostMatches = total }
  }
  if (!best || mostMatches < 2) return null
  const opp = players.find(p => p.id === best)
  if (!opp) return null
  return {
    id: best,
    name: opp.name,
    clan: opp.clan,
    playerWins: opponents[best].wins,
    oppWins: opponents[best].losses,
    total: mostMatches,
  }
}

export function deriveClanScore(players) {
  return players.reduce(
    (acc, p) => {
      if (p.clan === 'KKK') acc.KKK += p.points
      else if (p.clan === 'AE') acc.AE += p.points
      return acc
    },
    { KKK: 0, AE: 0 },
  )
}
