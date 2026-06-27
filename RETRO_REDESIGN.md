# RapidLan — Retro Redesign (Direction B · 2014-Gamescom)

A self-contained restyle. No new dependencies, no logic changes, no Firestore
schema changes. The build passes (`vite build`, 1823 modules, 0 errors).

## The palette

| Role        | Token                | Hex        | Notes                              |
|-------------|----------------------|------------|------------------------------------|
| Page        | `background`         | `#0c0d14`  | gunmetal-blue, deeper than before  |
| Surface     | `surface` / `card`   | `#14161f`  | panels                             |
| Elevated    | `surface-2`          | `#1c1f2b`  | inputs, hover                      |
| Signature   | `primary`            | `#8b5cf6`  | electric violet — also the winner/highlight color (gold is gone) |
| KKK clan    | `kkk`                | `#3b82f6`  | electric blue                      |
| AE clan     | `ae`                 | `#f97316`  | ESL orange (complement of blue)    |
| Live        | `success`            | `#34d399`  |                                    |
| Nemesis     | `danger`             | `#fb3d57`  |                                    |
| Text        | `foreground` / `secondary` / `muted-foreground` | `#eef0f6` / `#aab0c4` / `#8b90a6` | 3 tiers, all AA-safe on the base |

Rule going forward: **base + one signature + two clan colors.** Nothing else
gets to be an accent.

## The retro, delivered as texture (not layout)

- **Angular clipped panels** — `.clip-tactical` bevels top-left + bottom-right (the esports-booth card shape).
- **Thin glowing edges** — accent stripes and the clan bar carry a soft `shadow-glow-*`.
- **Oblique display type** — `.oblique` (skewX -7°) on hero titles and the big clan scores. Used sparingly; that's the signature.
- **Scanlines** — a faint global overlay via `body::before`. Bump it / add `.tex-grid` in Beamer mode for the full CRT projector feel.
- Type stack unchanged (Anton / Inter / JetBrains Mono) — it was already good.

## Files in this bundle

| File | What changed |
|---|---|
| `tailwind.config.js` | New tokens, one tight angular radius scale, glow shadows, keyframes |
| `src/index.css` | Retro base layer: scanlines, `.clip-tactical`, `.oblique`, `.text-glow-*`, reduced-motion guard |
| `src/config/index.js` | Clan colors → `#3b82f6` / `#f97316` (drives inline-styled bits) |
| `src/components/Panel.jsx` | Angular clip + glow accent + glowing stat numbers |
| `src/components/PageHero.jsx` | Oblique title, glowing kicker, clipped icon box |
| `src/components/PageShell.jsx` | Clipped buttons, glow on primary |
| `src/components/Layout.jsx` | Retro chrome **+ responsive mobile drawer** (was desktop-only) |
| `migrate-tokens.mjs` | Codemod: raw `zinc`/`sky`/`yellow`/`green`/`red` → tokens (713 occurrences) |

## Apply it

```bash
# 1. drop the files above into your repo (overwrite)
# 2. run the codemod once to convert the pages (Home, Tournament, Players, …)
node migrate-tokens.mjs            # or --dry to preview first
# 3. build / dev
npm run dev
```

`src/` in this bundle is **already migrated**, so you can also just diff it
against your tree instead of running the script.

## Optional follow-ups (not done, your call)

- **Beamer mode**: turn up the texture — add `.tex-grid`, a stronger scanline, maybe a slow `animate-sweep` light bar across the active bracket. It's the one screen where full CRT-cabinet maximalism fits.
- **One gold exception**: if you miss gold strictly for the #1 crown, add a single `gold: '#fbbf24'` token and use it only on the rank-1 medal. Everything else stays violet.
- **Oblique elsewhere**: try `.oblique` on the `LIVE` pill and champion overlay for extra speed — but stop there, over-skewing reads as costume.
