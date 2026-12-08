/** @type {import('tailwind.config').Config} */
export default {
  content: ['./app/**/*.{js,ts,jsx,tsx}', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Instrument Sans"', 'Inter', 'system-ui', 'sans-serif'],
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
      },
      letterSpacing: {
        widest2: '0.2em',
      },
      colors: {
        ink: {
          50: '#f7f6f3',
          100: '#efede7',
          200: '#ddd9cf',
          300: '#c2bba9',
          400: '#a2977f',
          500: '#8a7d62',
          600: '#6f634d',
          700: '#5a5040',
          800: '#3f382d',
          900: '#2b261e',
          950: '#181510',
        },
        accent: {
          50: '#f6f9f6',
          100: '#e8f0e8',
          200: '#d1e1d3',
          300: '#abc8b0',
          400: '#7da685',
          500: '#588765',
          600: '#416b4f',
          700: '#355641',
          800: '#2c4536',
          900: '#25392d',
          950: '#121f17',
        },
        gold: {
          100: '#f5ecdc',
          200: '#e9d9b8',
          300: '#d9bd84',
          400: '#c9a15c',
          500: '#b98b42',
          600: '#9c7034',
        },
      },
      boxShadow: {
        soft: '0 1px 2px rgba(24,21,16,0.04), 0 8px 24px -8px rgba(24,21,16,0.12)',
        lift: '0 2px 4px rgba(24,21,16,0.05), 0 16px 40px -12px rgba(24,21,16,0.18)',
      },
    },
  },
  plugins: [],
};
