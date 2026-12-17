import type { Tone } from './tokens'

/** Literal class names so Tailwind generates them: a soft wash of the tone over white. */
export const toneBg: Record<Tone, string> = {
  green: 'bg-wash-green',
  blue: 'bg-wash-blue',
  orange: 'bg-wash-orange',
  violet: 'bg-wash-violet',
  teal: 'bg-wash-teal',
  pink: 'bg-wash-pink',
}

/** The secondary line under a tile title: on a tone wash it needs a darker grey than ink2 to keep AA. */
export function secondaryText(tone?: Tone): string {
  return tone ? 'text-ink2-wash' : 'text-ink2'
}
