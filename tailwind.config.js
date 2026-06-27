/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        background: '#0d0d13',
        foreground: '#f5f3ef',
        surface:    '#16161f',
        'surface-2':'#1e1e2b',
        card:       '#15151d',
        border:     'rgba(255,255,255,0.08)',
        primary: {
          DEFAULT:    '#ff7a1a',
          foreground: '#0d0d13',
        },
        muted: {
          DEFAULT:    '#1e1e2b',
          foreground: '#9494b0',
        },
        kkk:     '#5aa6ff',
        ae:      '#ff4d6d',
        success: '#46e0a0',
        // legacy aliases so old pages keep working
        bg:      '#0d0d13',
        surface2: '#1e1e2b',
      },
      fontFamily: {
        display: ['Anton', 'sans-serif'],
        body:    ['Inter', 'system-ui', 'sans-serif'],
        mono:    ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
        // legacy aliases
        gaming: ['Anton', 'sans-serif'],
        ui:     ['Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        none: '0',
        sm:   '0.375rem',
        DEFAULT: '0.5rem',
        md:   '0.625rem',
        lg:   '0.875rem',
        xl:   '1.125rem',
        '2xl':'1.5rem',
        '3xl':'2rem',
        full: '9999px',
      },
      boxShadow: {
        glow:      '0 0 0 1px rgba(255,122,26,0.18), 0 0 28px -6px rgba(255,122,26,0.45)',
        'glow-sm': '0 0 18px -6px rgba(255,122,26,0.5)',
        'glow-kkk':'0 0 22px -6px rgba(90,166,255,0.55)',
        'glow-ae': '0 0 22px -6px rgba(255,77,109,0.55)',
        panel:     '0 1px 0 rgba(255,255,255,0.04) inset, 0 10px 30px -16px rgba(0,0,0,0.8)',
        'panel-lg':'0 1px 0 rgba(255,255,255,0.05) inset, 0 24px 60px -24px rgba(0,0,0,0.9)',
      },
      transitionTimingFunction: {
        smooth: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
}
