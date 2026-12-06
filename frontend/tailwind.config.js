/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#0B1120',
        surface: '#111827',
        elevated: '#182234',
        border: '#233044',
        accent: {
          DEFAULT: '#14B8A6',
          hover: '#0D9488',
          soft: 'rgba(20, 184, 166, 0.12)',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
