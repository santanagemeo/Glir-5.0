/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#E5484D',
          50: '#fef5f5',
          100: '#feebeb',
          200: '#fdd9da',
          300: '#fbb6b9',
          400: '#f8898e',
          500: '#f25f65',
          600: '#E5484D',
          700: '#c52a30',
          800: '#a3262b',
          900: '#862529',
          950: '#480f11',
        },
      },
    },
  },
  plugins: [],
};
