import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Dark theme base palette
        'charcoal': {
          950: '#0a0c0a',
          900: '#111311',
          800: '#1a1e1a',
          700: '#222822',
          600: '#2d342d',
          500: '#3a433a',
        },
        // Verde Selva Neon (action color)
        'jungle': {
          400: '#4ade80',
          500: '#22c55e',
          600: '#16a34a',
          neon: '#39ff14',
        },
      },
      fontFamily: {
        sans: ['Inter', 'Roboto', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 2px 8px 0 rgba(0,0,0,0.4)',
        'soft-lg': '0 4px 16px 0 rgba(0,0,0,0.5)',
        'green-glow': '0 0 12px rgba(57,255,20,0.35)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
    },
  },
  plugins: [],
}
export default config
