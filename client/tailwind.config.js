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

        // ——— App-wide editorial remap ———
        // The whole app was written against Tailwind's built-in `slate` (dark
        // surfaces) and `indigo` (accents). Instead of rewriting every page,
        // those ramps are redefined here so every existing utility resolves to
        // the warm paper/ink/clay palette — inverting surfaces (900 → paper)
        // and text (100 → ink) exactly like the landing page.
        slate: {
          50: '#FAF9F5',
          100: '#252722', // primary text (ink)
          200: '#34372F',
          300: '#45483F', // body text on cards
          400: '#5A5D54', // muted text
          500: '#6E7168', // faint labels / placeholders
          600: '#7A7D72', // tertiary micro-text, borders
          700: '#D6D1C4', // borders, secondary button surface
          800: '#E5E1D7', // inputs, tracks, hovers
          900: '#F7F5F0', // page background (paper)
          950: '#EDEAE1', // deep page background (auth screens)
        },
        indigo: {
          50: '#F7EFE9',
          100: '#F0E4DB', // clay wash
          200: '#E8D3C4',
          300: '#9E5F40', // hover accent (darkens on light UI)
          400: '#B46F4D', // clay — accent text/icons
          500: '#B46F4D', // clay — fills, hover of primary
          600: '#9E5F40', // clay dark — primary surfaces
          700: '#8A5238',
          800: '#6F4430',
          900: '#573626',
          950: '#3E271B',
        },
        // Status colors used as TEXT need darker values on the light palette
        emerald: { 300: '#10b981', 400: '#059669' },
        amber: { 400: '#d97706' },
        red: { 300: '#ef4444', 400: '#dc2626', 500: '#dc2626' },
        rose: { 500: '#e11d48' },
        sky: { 400: '#0284c7' },
        violet: { 400: '#7c3aed' },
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
