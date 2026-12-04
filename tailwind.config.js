/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#F5F3EE',
        card: '#FBFAF7',
        ink: '#15171C',
        muted: '#5E616A',
        rule: '#D9D5CB',
        accent: '#1F4FD1',
        sky: '#E3EDFF',
        skydeep: '#BCD4FF',
        coral: '#FF6B4A',
        sun: '#FFC83D',
        mint: '#3CC79C',
      },
      fontFamily: {
        serif: ['Newsreader', 'Georgia', 'serif'],
        sans: ['"Instrument Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
