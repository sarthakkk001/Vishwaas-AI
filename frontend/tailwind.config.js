/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        pine: '#13294B',
        mint: '#7DD3FC',
        emeraldbrand: '#0369A1',
        goldaccent: '#FEF3C7',
        forest: '#13294B',
        lime: '#7DD3FC',
        limehover: '#5BC2F5',
        amberbtn: '#FEF3C7',
        navy: '#13294B',
        teal: '#0369A1',
        canvas: '#F4F7FB',
        surface: '#FFFFFF',
        ink: '#0F1F38',
        muted: '#4E607A',
        safe: '#0F766E',
        warning: '#D97706',
        danger: '#C83737',
        borderline: '#D9E2EC',
        softblue: '#EAF2FA',
      },
      fontFamily: {
        sans: ['Outfit', '"Noto Sans Devanagari"', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        card: '20px',
        btn: '14px',
      },
      boxShadow: {
        card: '0 6px 20px -6px rgba(19, 41, 75, 0.08), 0 1px 4px rgba(19, 41, 75, 0.04)',
        elevated: '0 14px 34px -10px rgba(19, 41, 75, 0.16)',
      },
    },
  },
  plugins: [],
}
