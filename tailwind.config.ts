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
        primary: {
          50: '#FDF8F0',
          100: '#F5EDDB',
          200: '#E8D5B0',
          300: '#D4B87A',
          400: '#C4A265',
          500: '#A88642',
          600: '#8B6914',
          700: '#6D5210',
          800: '#4F3B0C',
          900: '#312508',
        },
        cream: {
          50: '#FFFDF7',
          100: '#FDF8F0',
          200: '#F5F0E8',
          300: '#EDE5D8',
          400: '#E0D4C2',
        },
        brown: {
          50: '#FAF5EF',
          100: '#F0E6D6',
          200: '#DCC9A8',
          300: '#C4A265',
          400: '#A88642',
          500: '#8B6914',
          600: '#6D5210',
          700: '#4F3B0C',
          800: '#3A2C09',
          900: '#251C06',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-up': 'slideUp 0.5s ease-out',
        'slide-right': 'slideRight 0.3s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideRight: {
          '0%': { opacity: '0', transform: 'translateX(-20px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
      },
    },
  },
  plugins: [],
}

export default config
