/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          forest: '#1B3B2B',
          'forest-dark': '#132A1F',
          cream: '#FAF6EE',
          'cream-alt': '#F2EBD9',
          gold: '#C59B43',
          'gold-light': '#E8D4A2',
        },
        variant: {
          olive: '#6B7A40',
          red: '#A83226',
          yellow: '#D99B26',
          brown: '#6E472B',
        },
        ink: {
          primary: '#1F2421',
          secondary: '#5A635D',
        },
        border: {
          subtle: '#E2DACB',
        }
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['Montserrat', 'system-ui', 'sans-serif'],
        hindi: ['"Noto Serif Devanagari"', 'serif'],
        script: ['Allura', 'cursive'],
      },
      boxShadow: {
        'subtle': '0 2px 10px rgba(27, 59, 43, 0.05)',
        'premium': '0 8px 30px rgba(27, 59, 43, 0.08)',
        'elevated': '0 14px 45px rgba(27, 59, 43, 0.12)',
      }
    },
  },
  plugins: [],
}

