/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        dark: {
          bg: '#0d1117',
          card: '#161b22',
          border: '#21262d',
          hover: '#1c2128',
        },
        teal: {
          DEFAULT: '#00c9a7',
          dark: '#00a88c',
        },
        amber: {
          DEFAULT: '#f59e0b',
        },
      },
      fontFamily: {
        mono: ['"Fira Code"', '"JetBrains Mono"', 'Consolas', 'monospace'],
      },
    },
  },
  plugins: [],
}

