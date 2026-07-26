/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js,ts}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        court: {
          DEFAULT: '#c8702f',
          light: '#e0a56a',
        },
        ink: '#0f1115',
        panel: '#171a21',
        line: '#252a34',
      },
    },
  },
  plugins: [],
}
