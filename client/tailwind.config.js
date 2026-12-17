/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f5f3ff',
          100: '#ede9fe',
          500: '#6366f1',
          600: '#4f46e5',
          700: '#4338ca',
        },
        // Landing palette — warm editorial (anti-generic)
        paper: '#F7F5F0',
        cream: '#EFECE4',
        ink: {
          DEFAULT: '#252722',
          soft: '#5C5F58',
          faint: '#8A8D84',
        },
        clay: {
          DEFAULT: '#B46F4D',
          dark: '#9E5F40',
          light: '#D9A98C',
          wash: '#F0E4DB',
        },
        line: '#E3DFD5',
      },
      fontFamily: {
        sans: ['"Instrument Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"Instrument Serif"', 'Georgia', 'serif'],
      },
      animation: {
        marquee: 'marquee 36s linear infinite',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
    },
  },
  plugins: [],
};
