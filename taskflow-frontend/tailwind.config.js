/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Sora"', 'sans-serif'],
        body: ['"Plus Jakarta Sans"', 'sans-serif'],
        mono: ['"DM Mono"', 'monospace'],
      },
      colors: {
        ink: {
          50: '#f5f4f0',
          100: '#e8e6df',
          200: '#d0ccc0',
          300: '#b0a990',
          400: '#8e8570',
          500: '#6e6558',
          600: '#524d44',
          700: '#3a3730',
          800: '#252320',
          900: '#141310',
          950: '#0a0908',
        },
        accent: {
          DEFAULT: '#c8502a',
          light: '#e8705a',
          dark: '#9e3a1a',
        },
        sage: '#7a9b7e',
        amber: '#d4a843',
      },
      animation: {
        'fade-up': 'fadeUp 0.6s ease forwards',
        'fade-in': 'fadeIn 0.4s ease forwards',
      },
      keyframes: {
        fadeUp: {
          from: { opacity: 0, transform: 'translateY(20px)' },
          to: { opacity: 1, transform: 'translateY(0)' },
        },
        fadeIn: {
          from: { opacity: 0 },
          to: { opacity: 1 },
        },
      },
    },
  },
  plugins: [],
}
