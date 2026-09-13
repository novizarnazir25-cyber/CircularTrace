/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        coffee: {
          50: '#FDFBF7',
          100: '#F5EFE6',
          200: '#E8DCC4',
          300: '#D5BE9E',
          400: '#B89B77',
          500: '#8C6D4F',
          600: '#6D4C3D',
          700: '#523429',
          800: '#3D2218',
          900: '#2A150D',
        },
        forest: {
          50: '#F2F9F5',
          100: '#D8F3DC',
          200: '#B7E4C7',
          300: '#74C69D',
          400: '#52B788',
          500: '#40916C',
          600: '#2D6A4F',
          700: '#1B4332',
          800: '#133224',
          900: '#0B1F16',
        }
      },
    },
  },
  plugins: [],
}
