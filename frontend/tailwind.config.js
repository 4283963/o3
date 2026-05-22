/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        jade: {
          50: '#f0f7f4',
          100: '#d9ebe3',
          200: '#b4d6c8',
          300: '#85bb9f',
          400: '#559b78',
          500: '#3a8060',
          600: '#2c684d',
          700: '#235440',
          800: '#1a4d3d',
          900: '#123729',
        },
        gold: {
          50: '#fefcf3',
          100: '#fdf7dc',
          200: '#faecb8',
          300: '#f7dc86',
          400: '#f2c74e',
          500: '#e8b024',
          600: '#c9a227',
          700: '#a58020',
          800: '#85661e',
          900: '#70551e',
        },
        cream: {
          50: '#fdfcfa',
          100: '#f8f5f0',
          200: '#f0ebe2',
          300: '#e5ddd0',
          400: '#d4c9b8',
        },
      },
      fontFamily: {
        serif: ['"Source Han Serif"', '"Noto Serif SC"', 'Georgia', 'serif'],
        sans: ['Inter', '"Noto Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 2px 16px rgba(26, 77, 61, 0.08)',
        'card': '0 4px 24px rgba(26, 77, 61, 0.12)',
        'elevated': '0 8px 32px rgba(26, 77, 61, 0.16)',
      },
    },
  },
  plugins: [],
};
