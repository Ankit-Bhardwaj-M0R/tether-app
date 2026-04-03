/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './components/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        bg: {
          base: '#0F0E0D',
          surface: '#1A1917',
          elevated: '#242220',
        },
        brand: {
          amber: '#E8A838',
          amberSoft: '#F2C06A',
          blush: '#E8856A',
        },
        text: {
          primary: '#F5F0E8',
          secondary: '#A09880',
          tertiary: '#5C5648',
        },
        status: {
          online: '#5DBD7A',
          error: '#E86A6A',
        },
      },
      fontFamily: {
        display: ['Fraunces_700Bold'],
        heading: ['DMSans_600SemiBold'],
        body: ['DMSans_400Regular'],
        mono: ['JetBrainsMono_400Regular'],
      },
    },
  },
  plugins: [],
};
