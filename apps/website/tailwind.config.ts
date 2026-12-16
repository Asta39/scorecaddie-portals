import type { Config } from 'tailwindcss'
import { colors, tones } from './lib/tokens'

const toneImages = Object.fromEntries(
  Object.entries(tones).map(([name, [light, deep]]) => [`tone-${name}`, `linear-gradient(160deg, ${light}, ${deep})`]),
)

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './content/**/*.ts'],
  theme: {
    extend: {
      colors,
      backgroundImage: toneImages,
      borderRadius: { card: '22px', tile: '28px' },
      fontFamily: {
        sans: ['-apple-system', 'system-ui', '"Segoe UI"', 'Roboto', '"Helvetica Neue"', 'Arial', 'sans-serif'],
      },
      maxWidth: { site: '1120px' },
    },
  },
  plugins: [],
}
export default config
