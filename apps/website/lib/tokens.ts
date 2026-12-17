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
  /** Pure white page (Ian, 17 Dec); cards and tiles are a quiet grey on it. */
  page: '#FFFFFF',
  card: '#F5F5F7',
  ink: '#000000',
  ink2: '#6C6C70',
  /** Secondary text on a tone wash: ink2 drops under 4.5:1 where the wash is strongest. */
  'ink2-wash': '#2C2C2E',
  sep: 'rgba(60,60,67,0.16)',
  brand: '#2E7D1F',
  'brand-text': '#3F7D0F',
  /** Eyebrow green on a tone wash: brand-text drops to 3.4–3.8:1 where the wash is strongest. */
  'brand-text-wash': '#163606',
}

/** Opacity of a tone's light end in the soft wash behind tiles that carry dark text: strong at the start, soft at the end. */
export const wash = { strong: 0.95, soft: 0.6 }
