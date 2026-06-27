import {
  Crosshair, Shield, Car, Flag, Palette, PartyPopper,
  Trophy, Gamepad2, Target, Dices, Swords, Goal,
} from 'lucide-react'

// Map known game names to a consistent lucide icon. Falls back to the game's
// `type`, then a generic gamepad. This replaces the old emoji-based icons so the
// UI reads like a proper broadcast graphic instead of relying on system emoji.
const BY_NAME = {
  'Counter-Strike': Crosshair,
  'Overwatch':      Shield,
  'Rocket League':  Car,
  'Mario Kart':     Flag,
  'Golf It!':       Goal,
  'Gartic Phone':   Palette,
  'Pummel Party':   PartyPopper,
}

const BY_TYPE = {
  shooter: Crosshair,
  sport:   Trophy,
  racing:  Flag,
  party:   PartyPopper,
  draw:    Palette,
  board:   Dices,
  fight:   Swords,
}

export function getGameIcon(game) {
  if (!game) return Gamepad2
  if (typeof game === 'string') return BY_NAME[game] ?? Gamepad2
  return BY_NAME[game.name] ?? BY_TYPE[game.type] ?? Gamepad2
}

// Small convenience wrapper so callers can render <GameIcon game={g} /> directly.
export function GameIcon({ game, className, strokeWidth = 1.75, ...rest }) {
  const Icon = getGameIcon(game)
  return <Icon className={className} strokeWidth={strokeWidth} {...rest} />
}

export { Target }
