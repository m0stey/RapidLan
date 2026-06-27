/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        background: '#16161f',
        foreground: '#f4f4f8',
        surface:    '#21212e',
        'surface-2':'#27273a',
        card:       '#21212e',
        border:     'rgba(255,255,255,0.10)',
        primary: {
          DEFAULT:    '#f97316',
          foreground: '#16161f',
        },
        muted: {
          DEFAULT:    '#27273a',
          foreground: '#8b8ba8',
        },
        kkk:     '#60a5fa',
        ae:      '#f43f5e',
        success: '#4ade80',
        // legacy aliases so old pages keep working
        bg:      '#16161f',
        surface2: '#27273a',
      },
      fontFamily: {
        display: ['Anton', 'sans-serif'],
        body:    ['Inter', 'system-ui', 'sans-serif'],
        mono:    ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
        // legacy aliases
        gaming: ['Anton', 'sans-serif'],
        ui:     ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
