/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
    './src/index.css',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#023526',
          50: '#F0F7F4',
          100: '#DCEEE6',
          200: '#B8DDD0',
          300: '#8BC4B0',
          400: '#5A9F85',
          500: '#034432',
          600: '#023526',
          700: '#023526',
          800: '#023526',
          900: '#012319',
        },
        'primary-dark': '#034432',
        gold: {
          DEFAULT: '#C5A880',
          50: '#FAF8F5',
          100: '#F3EDE2',
          200: '#E7DBC5',
          300: '#DBC9A7',
          400: '#CFB88E',
          500: '#C5A880',
          600: '#B4966C',
          700: '#9C7F56',
          800: '#7E6542',
          900: '#604B30',
        },
        dark: {
          DEFAULT: '#2E353A',
          50: '#F1F3F4',
          100: '#D4D8DB',
          200: '#A9B1B7',
          300: '#7E8A93',
          400: '#53636F',
          500: '#2E353A',
          600: '#252B2F',
          700: '#1C2124',
          800: '#131719',
          900: '#0A0D0E',
        },
        surface: '#F8FAFC',
        border: '#E2E8F0',
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
        'card-hover': '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
        sidebar: '4px 0 12px 0 rgba(0,0,0,0.06)',
      },
      fontSize: {
        '2xs': ['0.65rem', { lineHeight: '1.25' }],
        md: ['14px', { lineHeight: '1.5' }],
      },
      keyframes: {
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(0.95) translateY(-10px)' },
          '100%': { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
      },
      animation: {
        'scale-in': 'scale-in 0.2s ease-out forwards',
      },
    },
  },
  plugins: [],
};
