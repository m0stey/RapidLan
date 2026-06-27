export const CLANS = {
  KKK: { tag: 'KKK', name: 'Kuhl Kids Klub', color: '#3b82f6', textClass: 'text-kkk', borderClass: 'border-kkk' },
  AE:  { tag: 'AE',  name: 'Alpha Erpel',     color: '#f97316', textClass: 'text-ae',  borderClass: 'border-ae'  },
}

// id === name for simplicity (names are unique)
export const PLAYERS = [
  { id: 'Mobsi', name: 'Mobsi', clan: 'KKK' },
  { id: 'Kim',   name: 'Kim',   clan: 'KKK' },
  { id: 'Chief', name: 'Chief', clan: 'KKK' },
  { id: 'Mosel', name: 'Mosel', clan: 'KKK' },
  { id: 'Nösi',  name: 'Nösi',  clan: 'KKK' },
  { id: 'Paul',  name: 'Paul',  clan: 'KKK' },
  { id: 'Alex',  name: 'Alex',  clan: 'KKK' },
  { id: 'Tobi',  name: 'Tobi',  clan: 'AE'  },
  { id: 'Rene',  name: 'Rene',  clan: 'AE'  },
  { id: 'Hoppe', name: 'Hoppe', clan: 'AE'  },
  { id: 'Jere',  name: 'Jere',  clan: 'AE'  },
  { id: 'Melle', name: 'Melle', clan: 'AE'  },
]

export const GAMES = [
  { name: 'Counter-Strike', icon: '🎯', type: 'shooter' },
  { name: 'Overwatch',      icon: '🦸', type: 'shooter' },
  { name: 'Rocket League',  icon: '🚗', type: 'sport'   },
  { name: 'Mario Kart',     icon: '🏎️', type: 'racing'  },
  { name: 'Golf It!',       icon: '⛳', type: 'racing'  },
  { name: 'Gartic Phone',   icon: '🎨', type: 'party'   },
  { name: 'Pummel Party',   icon: '🎉', type: 'party'   },
]

export const FORMATS = [
  { id: '1v1',  label: 'Einzel-Bracket',    desc: 'K.o.-System mit automatischen Freilosen.' },
  { id: 'ffa',  label: 'Jeder-gegen-jeden', desc: 'Platzierung eintragen — gut für Party-Games.' },
  { id: '2v2',  label: '2v2 Team-Bracket',  desc: 'Teams mit je 2 Spielern im K.o.-System.', teamSize: 2 },
  { id: '3v3',  label: '3v3 Team-Bracket',  desc: 'Teams mit je 3 Spielern im K.o.-System.', teamSize: 3 },
  { id: '5v5',  label: '5v5 Team-Bracket',  desc: 'Teams mit je 5 Spielern im K.o.-System.', teamSize: 5 },
  { id: '6v6',  label: '6v6 Team-Bracket',  desc: 'Teams mit je 6 Spielern im K.o.-System.', teamSize: 6 },
]

export function isTeamFormat(formatId) {
  return FORMATS.find(f => f.id === formatId)?.teamSize != null
}

export function getTeamSize(formatId) {
  return FORMATS.find(f => f.id === formatId)?.teamSize ?? null
}

// Default scoring — overridable per-session via Firestore settings
export const DEFAULT_SCORING = {
  bracket: { champion: 10, finalist: 6, semifinal: 3, participant: 1 },
  ffa: [10, 6, 4, 2, 1, 1],   // positions 1–6
  ffaDefault: 1,                // position 7+
  matchWinBonus: 0,             // flat bonus per bracket match won
  gameMultipliers: { shooter: 1, sport: 1, racing: 1, party: 1 },
}

export const MULTIPLIER_OPTIONS = [0.5, 0.75, 1, 1.25, 1.5, 2]

export function getPlayer(id) {
  return PLAYERS.find(p => p.id === id) ?? null
}

export function getGame(name) {
  return GAMES.find(g => g.name === name) ?? null
}

export function clanColor(clanTag) {
  return CLANS[clanTag]?.color ?? '#94a3b8'
}
