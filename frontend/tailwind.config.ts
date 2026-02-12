import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        background: {
          light: '#ffffff',
          dark: '#0f0f12',
          darkSecondary: '#1a1a1f',
        },
        foreground: {
          light: '#1a1a1a',
          dark: '#f5f5f7',
        },
        accent: {
          primary: '#6366f1',
          secondary: '#ec4899',
        },
        border: {
          light: '#e5e5e7',
          dark: '#2a2a2f',
        },
      },
      backgroundColor: {
        dark: '#0f0f12',
        'dark-secondary': '#1a1a1f',
      },
      textColor: {
        'dark-primary': '#f5f5f7',
        'dark-secondary': '#a1a1a6',
      },
      boxShadow: {
        'dark-sm': '0 1px 3px rgba(0, 0, 0, 0.3)',
        'dark-md': '0 4px 12px rgba(0, 0, 0, 0.4)',
        'dark-lg': '0 10px 30px rgba(0, 0, 0, 0.5)',
      },
      borderRadius: {
        xl: '0.75rem',
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'pulse-soft': 'pulseSoft 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.7' },
        },
      },
      transitionDuration: {
        250: '250ms',
        350: '350ms',
      },
    },
  },
  plugins: [],
}

export default config
