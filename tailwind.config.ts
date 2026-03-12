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
        // Deep black base
        void: {
          950: '#0a0a0a',
          900: '#0f0f0f',
          800: '#141414',
          700: '#1a1a1a',
        },
        // Charcoal — used by server/listing pages
        charcoal: {
          900: '#111111',
          800: '#1c1c1c',
          700: '#252525',
          600: '#303030',
        },
        // Dark jungle green
        jungle: {
          950: '#0d1f15',
          900: '#111f17',
          800: '#1a3a2a',
          700: '#1f4a34',
          600: '#2d5a3d',
          500: '#3a7a52',
          400: '#4a9a68',
          300: '#5cb87e',
        },
        // Moss green (subtle)
        moss: {
          800: '#1c2e20',
          700: '#243828',
          600: '#2d5a3d',
          500: '#3d7a52',
        },
        // Amber / gold highlight
        amber: {
          700: '#7a5a1e',
          600: '#9a7228',
          500: '#c9a84c',
          400: '#d9bc70',
          300: '#e8d090',
        },
        // Blood red for alerts/destructive
        blood: {
          900: '#2a0808',
          800: '#4a1010',
          700: '#6a1a1a',
          600: '#8b2020',
          500: '#a83030',
          400: '#c05050',
          300: '#d97070',
        },
        // Neutral gray
        stone: {
          950: '#0c0c0c',
          900: '#141414',
          800: '#1e1e1e',
          700: '#282828',
          600: '#383838',
          500: '#505050',
          400: '#707070',
          300: '#a0a0a0',
          200: '#c8c8c8',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', '"Georgia"', '"Times New Roman"', 'serif'],
        sans: ['"Inter"', '"Helvetica Neue"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"Fira Code"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        'soft': '0 2px 8px 0 rgba(0,0,0,0.6)',
        'soft-lg': '0 4px 24px 0 rgba(0,0,0,0.7)',
        'jungle-glow': '0 0 16px rgba(45,90,61,0.6)',
        'jungle-glow-sm': '0 0 8px rgba(45,90,61,0.4)',
        'amber-glow': '0 0 12px rgba(201,168,76,0.4)',
        'card': '0 1px 3px rgba(0,0,0,0.5), 0 0 0 1px rgba(45,90,61,0.12)',
        'card-hover': '0 4px 12px rgba(0,0,0,0.6), 0 0 0 1px rgba(45,90,61,0.35), 0 0 16px rgba(45,90,61,0.15)',
      },
      backgroundImage: {
        'jungle-gradient': 'linear-gradient(135deg, #0a0a0a 0%, #0d1f15 50%, #0a0a0a 100%)',
        'hero-gradient': 'linear-gradient(to bottom, rgba(10,10,10,0) 0%, rgba(10,10,10,0.7) 60%, rgba(10,10,10,1) 100%)',
        'card-gradient': 'linear-gradient(135deg, #141414 0%, #0f1a12 100%)',
        'amber-gradient': 'linear-gradient(135deg, #7a5a1e, #c9a84c)',
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.4s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(8px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}

export default config
