/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#09090B',
        surface: '#111215',
        elevated: '#181A1F',
        subtle: '#202228',
        border: {
          DEFAULT: '#24262D',
          strong: '#343741',
        },
        accent: {
          DEFAULT: '#14B8A6',
          hover: '#0D9488',
          text: '#2DD4BF',
          soft: 'rgba(20, 184, 166, 0.10)',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      boxShadow: {
        panel: '0 1px 0 0 rgba(255, 255, 255, 0.03) inset, 0 8px 24px -12px rgba(0, 0, 0, 0.55)',
      },
    },
  },
  plugins: [],
};
