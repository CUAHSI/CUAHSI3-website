import type { Config } from 'tailwindcss'

export default {
  content: [
    './components/**/*.{vue,js,ts}',
    './layouts/**/*.vue',
    './pages/**/*.vue',
    './app.vue',
  ],
  theme: {
    extend: {
      colors: {
        // The Open Water look (direction C, Jordan 12 December 2026); the older palette (ink, navy, clay, sand, paper, muted
        // and others) was removed once no page used it (Jordan, 13 December 2026). Names that are not Tailwind palettes: a key
        // here such as `slate` would replace Tailwind's whole slate-50..950 scale.
        water:        '#1F6FB2',
        ground:       '#F3F7F8',
        deep:         '#12303F',
        steel:        '#4A6170',
        pool:         '#DCEEFA',
      },
      fontFamily: {
        dm:      ['"DM Sans"', 'sans-serif'],
      },
      maxWidth: {
        site: '1240px',
      },
      animation: {
        livePulse: 'livePulse 1.8s ease-in-out infinite',
      },
      keyframes: {
        livePulse: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.35' },
        },
      },
    },
  },
  plugins: [],
} satisfies Config
