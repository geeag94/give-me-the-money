/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        pretendard: ["'Pretendard Variable'", 'Pretendard', 'sans-serif'],
        galmuri: ['Galmuri9', 'monospace'],
      },
    },
  },
  plugins: [],
}
