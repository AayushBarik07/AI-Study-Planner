/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'Segoe UI', 'Roboto', 'Helvetica', 'Arial', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#f0f7ff',
          100: '#e0eeff',
          200: '#c2deff',
          300: '#91c6ff',
          400: '#5ba6ff',
          500: '#2f86ff',
          600: '#1f6ae6',
          700: '#1b56b8',
          800: '#173f86',
          900: '#132f63',
        },
      },
    },
  },
  plugins: [],
};
