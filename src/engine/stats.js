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
    // Team tournaments: participants have memberIds; expand team IDs to player IDs
    const isTeam = t.participants?.some(p => p.memberIds != null)
    const teamMembersMap = isTeam
      ? Object.fromEntries(t.participants.map(p => [p.id, p.memberIds ?? []]))
      : null

    const expandParticipant = (id) => isTeam ? (teamMembersMap[id] ?? []) : [id]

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

    // Award points to each participant (or each team member for team tournaments)
    for (const part of t.participants) {
      const rawPts = pl[part.id] ?? scoring.bracket.participant
      const isChamp = part.id === champId
      const isFinal = part.id === champId || part.id === finalistId

      for (const pid of expandParticipant(part.id)) {
        const s = base[pid]
        if (!s) continue
        s.played++
        s.points += Math.round(rawPts * multiplier)
        if (isChamp) {
          s.won++
          s.perGame[t.gameName] = (s.perGame[t.gameName] ?? 0) + 1
        }
        if (isFinal) s.finals++
      }
    }

    // Match-level stats (team tournaments: expand winner/loser team to members; skip H2H for teams)
    if (t.format !== 'ffa' && t.bracket) {
      t.bracket.rounds.forEach(round => {
        round.forEach(m => {
          if (!m.winner || !m.a || !m.b) return // skip byes
          const loserTeam = m.a === m.winner ? m.b : m.a
          const winnerPids = expandParticipant(m.winner)
          const loserPids  = expandParticipant(loserTeam)

          for (const pid of winnerPids) {
            if (base[pid]) {
              base[pid].matchWins++
              if (scoring.matchWinBonus > 0) base[pid].points += scoring.matchWinBonus
            }
          }
          for (const pid of loserPids) {
            if (base[pid]) base[pid].matchLosses++
          }

          if (!isTeam) recordH2H(m.winner, loserTeam)
        })
      })
    }

    // Game kings: for team tournaments, credit all winning team members
    if (champId) {
      gameKings[t.gameName] = gameKings[t.gameName] ?? {}
      for (const pid of expandParticipant(champId)) {
        gameKings[t.gameName][pid] = (gameKings[t.gameName][pid] ?? 0) + 1
      }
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

export function deriveSleepDeficit(tournaments = [], players = []) {
  const done = tournaments.filter(t => t.status === 'done')
  const latest = {}

  for (const t of done) {
    const ts = t.completedAt ?? t.date
    if (!ts?.toDate) continue
    const d = ts.toDate()
    const hour = d.getHours()
    const min  = d.getMinutes()
    const effectiveMinutes = hour < 7 ? hour * 60 + min + 1440 : hour * 60 + min
    const timeStr = String(hour).padStart(2, '0') + ':' + String(min).padStart(2, '0')

    for (const part of (t.participants ?? [])) {
      const memberIds = part.memberIds?.length ? part.memberIds : [part.id]
      for (const pid of memberIds) {
        if (!latest[pid] || effectiveMinutes > latest[pid].effectiveMinutes) {
          latest[pid] = { effectiveMinutes, latestTime: timeStr, latestGame: t.gameName }
        }
      }
    }
  }

  return players
    .filter(p => latest[p.id])
    .map(p => ({
      id: p.id,
      name: p.name,
      clan: p.clan,
      latestTime: latest[p.id].latestTime,
      latestGame: latest[p.id].latestGame,
      effectiveMinutes: latest[p.id].effectiveMinutes,
    }))
    .sort((a, b) => b.effectiveMinutes - a.effectiveMinutes)
    .slice(0, 5)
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

// Elo ratings computed from all bracket matches + FFA pairwise comparisons (chronological)
export function deriveElo(tournaments = []) {
  const elos = {}
  PLAYERS.forEach(p => { elos[p.id] = 1000 })
  const K = 32

  const done = [...tournaments.filter(t => t.status === 'done')]
    .sort((a, b) => (a.date?.toMillis?.() ?? 0) - (b.date?.toMillis?.() ?? 0))

  function updateElo(winnerId, loserId) {
    if (elos[winnerId] === undefined || elos[loserId] === undefined) return
    const eA = elos[winnerId]
    const eB = elos[loserId]
    const expA = 1 / (1 + Math.pow(10, (eB - eA) / 400))
    elos[winnerId] = Math.round(eA + K * (1 - expA))
    elos[loserId]  = Math.round(eB + K * (0 - (1 - expA)))
  }

  for (const t of done) {
    if (t.format !== 'ffa' && t.bracket) {
      t.bracket.rounds.forEach(round => {
        round.forEach(m => {
          if (!m.winner || !m.a || !m.b) return
          updateElo(m.winner, m.a === m.winner ? m.b : m.a)
        })
      })
    } else if (t.format === 'ffa' && t.ranking?.length > 1) {
      for (let i = 0; i < t.ranking.length; i++) {
        for (let j = i + 1; j < t.ranking.length; j++) {
          updateElo(t.ranking[i], t.ranking[j])
        }
      }
    }
  }
  return elos
}

// Current tournament win streak (consecutive wins from most recent, tournaments newest-first)
export function deriveRampage(playerId, tournaments = []) {
  const participated = tournaments.filter(t => {
    if (t.status !== 'done') return false
    return t.participants?.some(p =>
      p.id === playerId || (p.memberIds ?? []).includes(playerId)
    )
  })
  let streak = 0
  for (const t of participated) {
    const champTeamOrPlayer = t.format === 'ffa' ? t.ranking?.[0] : t.champion
    const champPart = t.participants?.find(p => p.id === champTeamOrPlayer)
    const playerWon = champTeamOrPlayer === playerId ||
      (champPart?.memberIds ?? []).includes(playerId)
    if (playerWon) streak++
    else break
  }
  return streak
}

// Best FFA co-top-3 partner (min. 2 shared top-3 finishes)
export function deriveDuoSynergie(playerId, tournaments = [], players = []) {
  const counts = {}
  for (const t of tournaments.filter(t => t.status === 'done' && t.format === 'ffa')) {
    const top3 = (t.ranking ?? []).slice(0, 3)
    if (!top3.includes(playerId)) continue
    top3.forEach(pid => {
      if (pid !== playerId) counts[pid] = (counts[pid] ?? 0) + 1
    })
  }
  let best = null, bestN = 0
  for (const [pid, n] of Object.entries(counts)) {
    if (n > bestN) { best = pid; bestN = n }
  }
  if (!best || bestN < 2) return null
  const partner = players.find(p => p.id === best)
  if (!partner) return null
  return { id: best, name: partner.name, clan: partner.clan, count: bestN }
}
