import type { Config } from 'tailwindcss'
import { colors, tones, wash } from './lib/tokens'

const hexA = (hex: string, a: number) => hex + Math.round(a * 255).toString(16).padStart(2, '0')

const toneImages = {
  ...Object.fromEntries(Object.entries(tones).map(([name, [light, deep]]) => [`tone-${name}`, `linear-gradient(160deg, ${light}, ${deep})`])),
  // Soft washes for tiles that carry dark text (white on the light end fails AA).
  ...Object.fromEntries(Object.entries(tones).map(([name, [light]]) => [`wash-${name}`, `linear-gradient(160deg, ${hexA(light, wash.strong)}, ${hexA(light, wash.soft)})`])),
}

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './content/**/*.ts', './lib/**/*.ts'],
  theme: {
    extend: {
      colors,
      backgroundImage: toneImages,
      borderRadius: { card: '22px', tile: '28px' },
      fontFamily: {
        sans: ['-apple-system', 'system-ui', '"Segoe UI"', 'Roboto', '"Helvetica Neue"', 'Arial', 'sans-serif'],
      },
      spacing: { gutter: 'var(--gutter)' },
    },
  },
  plugins: [],
}
export default config
