#!/usr/bin/env node
/**
 * RapidLan token migration — converts raw Tailwind colors to design tokens.
 *
 *   node migrate-tokens.mjs          # apply changes in place
 *   node migrate-tokens.mjs --dry    # preview counts only
 *
 * What it does:
 *   • collapses the 6 stray zinc grays into 3 readable tiers
 *     (foreground / secondary / muted-foreground) — also fixes the
 *     zinc-500/600 contrast failures, since muted-foreground is the floor
 *   • kills the leftover old palette: sky-400 → kkk, orange-400 → ae
 *   • folds gold/winner (yellow-*) into the violet signature (primary)
 *   • maps green → success, red/rose → danger
 *   • font-gaming → font-display, font-ui → font-body
 *
 * Corner radii are NOT rewritten — the new tailwind.config already unifies
 * every rounded-* into the tight angular scale, so class names can stay.
 */
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const DRY = process.argv.includes('--dry')
const ROOT = 'src'

// [from, to] — order is irrelevant, every `from` is a full, bounded class.
const MAP = [
  // text tiers
  ['text-white', 'text-foreground'],
  ['text-zinc-50', 'text-foreground'], ['text-zinc-100', 'text-foreground'], ['text-zinc-200', 'text-foreground'],
  ['text-zinc-300', 'text-secondary'], ['text-zinc-400', 'text-secondary'],
  ['text-zinc-500', 'text-muted-foreground'], ['text-zinc-600', 'text-muted-foreground'],
  ['text-zinc-700', 'text-muted-foreground'], ['text-zinc-800', 'text-muted-foreground'], ['text-zinc-900', 'text-muted-foreground'],
  // old KKK blue → token
  ['text-sky-300', 'text-kkk'], ['text-sky-400', 'text-kkk'], ['text-sky-500', 'text-kkk'],
  // AE is orange now
  ['text-orange-300', 'text-ae'], ['text-orange-400', 'text-ae'], ['text-orange-500', 'text-ae'],
  // gold/winner folded into violet signature
  ['text-yellow-300', 'text-primary'], ['text-yellow-400', 'text-primary'], ['text-yellow-500', 'text-primary'],
  ['text-amber-300', 'text-primary'], ['text-amber-400', 'text-primary'],
  // semantic
  ['text-green-300', 'text-success'], ['text-green-400', 'text-success'], ['text-green-500', 'text-success'], ['text-emerald-400', 'text-success'],
  ['text-red-300', 'text-danger'], ['text-red-400', 'text-danger'], ['text-red-500', 'text-danger'],
  ['text-rose-400', 'text-danger'], ['text-rose-500', 'text-danger'],

  // backgrounds
  ['bg-zinc-950', 'bg-background'], ['bg-zinc-900', 'bg-background'],
  ['bg-zinc-800', 'bg-card'], ['bg-zinc-700', 'bg-surface-2'], ['bg-zinc-600', 'bg-surface-2'],
  ['bg-sky-400', 'bg-kkk'], ['bg-sky-500', 'bg-kkk'],
  ['bg-orange-400', 'bg-ae'], ['bg-orange-500', 'bg-ae'],
  ['bg-yellow-400', 'bg-primary'], ['bg-yellow-500', 'bg-primary'],
  ['bg-green-400', 'bg-success'], ['bg-green-500', 'bg-success'],
  ['bg-red-400', 'bg-danger'], ['bg-red-500', 'bg-danger'], ['bg-rose-500', 'bg-danger'],

  // borders
  ['border-zinc-500', 'border-border-strong'], ['border-zinc-600', 'border-border-strong'],
  ['border-zinc-700', 'border-border'], ['border-zinc-800', 'border-border'], ['border-zinc-900', 'border-border'],
  ['border-sky-400', 'border-kkk'], ['border-sky-500', 'border-kkk'],
  ['border-orange-400', 'border-ae'], ['border-orange-500', 'border-ae'],
  ['border-yellow-400', 'border-primary'], ['border-yellow-500', 'border-primary'],
  ['border-green-400', 'border-success'], ['border-green-500', 'border-success'],
  ['border-red-400', 'border-danger'], ['border-red-500', 'border-danger'], ['border-rose-500', 'border-danger'],

  // font aliases
  ['font-gaming', 'font-display'], ['font-ui', 'font-body'],
]

const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const RULES = MAP.map(([from, to]) => ({
  re: new RegExp(`\\b${esc(from)}(/\\d+)?\\b`, 'g'),
  to,
}))

function walk(dir) {
  let files = []
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    const s = statSync(p)
    if (s.isDirectory()) files = files.concat(walk(p))
    else if (/\.(jsx?|tsx?)$/.test(name)) files.push(p)
  }
  return files
}

let totalHits = 0
const perRule = Object.create(null)

for (const file of walk(ROOT)) {
  let src = readFileSync(file, 'utf8')
  let hits = 0
  for (const { re, to } of RULES) {
    src = src.replace(re, (_m, op) => {
      hits++; totalHits++
      perRule[to] = (perRule[to] || 0) + 1
      return to + (op || '')
    })
  }
  if (hits && !DRY) writeFileSync(file, src)
  if (hits) console.log(`${DRY ? '[dry] ' : ''}${file.padEnd(42)} ${hits} replacements`)
}

console.log('\n' + (DRY ? 'Would replace' : 'Replaced') + ` ${totalHits} class occurrences.`)
if (DRY) console.log('Run without --dry to apply.')
