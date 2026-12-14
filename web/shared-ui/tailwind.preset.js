/** @type {import('tailwindcss').Config} */
export default {
  theme: {
    extend: {
      colors: {
        'racing-green': {
          DEFAULT: '#0E4D47',
          50: '#EEF7F6',
          100: '#D4ECEA',
          200: '#A9D9D4',
          300: '#74BFBA',
          400: '#3D9E97',
          500: '#1D7871',
          600: '#135F58',
          700: '#0E4D47',
          800: '#0A3B36',
          900: '#062825',
          950: '#031715',
        },
        gold: {
          DEFAULT: '#8C6A1F',
          50: '#FBF7EC',
          100: '#F5EBD0',
          200: '#EAD59F',
          300: '#DDB968',
          400: '#CD9E3B',
          500: '#B58325',
          600: '#8C6A1F',
          700: '#705218',
          800: '#594014',
          900: '#453111',
        },
        ivory: '#FAF8F3',
        slateink: '#182423',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 10px 30px -12px rgba(14, 77, 71, 0.14)',
        elevated: '0 20px 50px -16px rgba(6, 40, 37, 0.25)',
      },
    },
  },
};
