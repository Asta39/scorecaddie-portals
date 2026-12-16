/** Colours from the app's Folio kit (lib/widgets/folio/folio.dart), light only. */
export type Tone = 'green' | 'blue' | 'orange' | 'violet' | 'teal' | 'pink'

/** FoTone gradients: [light, deep], drawn at 160deg. */
export const tones: Record<Tone, [light: string, deep: string]> = {
  green: ['#7FD14A', '#2E7D1F'],
  blue: ['#5AA9FF', '#1F6FD1'],
  orange: ['#FFAA33', '#E46F00'],
  violet: ['#B98BFF', '#7440D6'],
  teal: ['#45C6DC', '#178EA4'],
  pink: ['#FF6B86', '#D42A48'],
}

export const colors = {
  page: '#F2F2F7',
  card: '#FFFFFF',
  ink: '#000000',
  ink2: '#6C6C70',
  sep: 'rgba(60,60,67,0.16)',
  brand: '#2E7D1F',
  'brand-text': '#3F7D0F',
}
