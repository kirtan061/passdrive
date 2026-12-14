import sharedPreset from '@passdrive/shared-ui/tailwind.preset';

/** @type {import('tailwindcss').Config} */
export default {
  presets: [sharedPreset],
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
    '../shared-ui/src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        'british-racing-green': '#0E4D47',
        'passdrive-gold': '#8C6A1F',
      },
    },
  },
  plugins: [],
};
