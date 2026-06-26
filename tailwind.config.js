/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        kkk: {
          DEFAULT: '#3B82F6',
          dark: '#1D4ED8',
        },
        ae: {
          DEFAULT: '#EF4444',
          dark: '#DC2626',
        },
        bg:      '#09090B',
        surface: '#18181B',
        card:    '#27272A',
        border:  '#3F3F46',
      },
      fontFamily: {
        gaming: ['Orbitron', 'monospace'],
        ui:     ['Rajdhani', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
