/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        heading: ['Oswald', 'sans-serif'],
        sans: ['Inter', 'sans-serif'],
        mono: ['Inter', 'sans-serif'], // Перевизначення для повного вилучення monospace
      },
      colors: {
        yellow: {
          300: 'rgb(var(--brand-yellow-300) / <alpha-value>)',
          400: 'rgb(var(--brand-yellow-400) / <alpha-value>)',
          500: 'rgb(var(--brand-yellow-500) / <alpha-value>)',
          600: 'rgb(var(--brand-yellow-600) / <alpha-value>)',
        },
        dark: {
          bg: 'rgb(var(--dark-bg) / <alpha-value>)',
          surface: 'rgb(var(--dark-surface) / <alpha-value>)',
          border: 'rgb(var(--dark-border) / <alpha-value>)',
          accent: 'rgb(var(--dark-accent) / <alpha-value>)',
          imdb: 'rgb(var(--dark-accent) / <alpha-value>)',
          textPrimary: 'rgb(var(--dark-text-primary) / <alpha-value>)',
          textSecondary: 'rgb(var(--dark-text-secondary) / <alpha-value>)',
        },
        light: {
          bg: '#ECE8E1',
          surface: '#F5F2EC',
          border: '#D8D2C7',
          accent: '#E11D48',
          accentInk: '#BE123C',
          tint: '#FBE4E9',
          textPrimary: '#1C1A17',
          textSecondary: '#666056',
        }
      },
      borderRadius: {
        'xs': '4px',
        'sm': '8px',
        'md': '12px',
        'lg': '16px',
      }
    },
  },
  plugins: [],
}
