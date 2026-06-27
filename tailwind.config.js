/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // --- core surfaces (gunmetal-blue stack) ---
        background:   '#0c0d14',
        foreground:   '#eef0f6',
        surface:      '#14161f',
        'surface-2':  '#1c1f2b',
        card:         '#14161f',
        border:       'rgba(255,255,255,0.08)',
        'border-strong':'rgba(255,255,255,0.16)',

        // --- signature accent (electric violet, Twitch-era) ---
        primary: {
          DEFAULT:    '#8b5cf6',
          foreground: '#0c0d14',
        },

        // --- text tiers (all contrast-safe on #0c0d14) ---
        secondary: '#aab0c4',                 // text-secondary
        muted: {
          DEFAULT:    '#1c1f2b',
          foreground: '#8b90a6',              // text-muted-foreground
        },

        // --- clans (near-complementary: electric blue vs ESL orange) ---
        kkk: '#3b82f6',
        ae:  '#f97316',

        // --- semantic ---
        success: '#34d399',                   // live / online
        danger:  '#fb3d57',                   // nemesis / destructive

        // legacy aliases kept so nothing breaks pre-migration
        bg:       '#0c0d14',
        surface2: '#1c1f2b',
      },

      fontFamily: {
        display: ['Anton', 'sans-serif'],
        body:    ['Inter', 'system-ui', 'sans-serif'],
        mono:    ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
        gaming:  ['Anton', 'sans-serif'],     // legacy alias
        ui:      ['Inter', 'system-ui', 'sans-serif'],
      },

      // One tight, angular radius scale. Even un-migrated rounded-lg/xl
      // collapse to a sharp tactical corner — instant visual consistency.
      borderRadius: {
        none: '0',
        sm:   '2px',
        DEFAULT: '3px',
        md:   '3px',
        lg:   '4px',
        xl:   '5px',
        '2xl':'6px',
        '3xl':'8px',
        full: '9999px',
      },

      boxShadow: {
        'glow-primary': '0 0 0 1px rgba(139,92,246,.35), 0 0 22px -4px rgba(139,92,246,.65)',
        'glow-kkk':     '0 0 0 1px rgba(59,130,246,.35), 0 0 22px -4px rgba(59,130,246,.65)',
        'glow-ae':      '0 0 0 1px rgba(249,115,22,.35), 0 0 22px -4px rgba(249,115,22,.65)',
        'glow-success': '0 0 0 1px rgba(52,211,153,.30), 0 0 18px -4px rgba(52,211,153,.55)',
        'glow-danger':  '0 0 0 1px rgba(251,61,87,.35), 0 0 18px -4px rgba(251,61,87,.55)',
      },

      keyframes: {
        scanDrift: { from: { backgroundPositionY: '0' }, to: { backgroundPositionY: '6px' } },
        flicker: {
          '0%,19%,21%,55%,57%,100%': { opacity: '1' },
          '20%,56%': { opacity: '.55' },
        },
        sweep: { from: { transform: 'translateX(-110%)' }, to: { transform: 'translateX(110%)' } },
      },
      animation: {
        flicker: 'flicker 4s linear infinite',
        sweep: 'sweep 2.4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
