import type { Tone } from '@/lib/tokens'

/**
 * A picture from the app. `screen` is a whole capture (its rounded corners are
 * already in the file); `card` is a card cut out of one, shown on a tile.
 * width and height are the file's pixels (tests/content.test.ts checks them).
 */
export type Shot = {
  src: string
  alt: string
  caption: string
  kind: 'screen' | 'card'
  width: number
  height: number
}

/**
 * How a chapter lays out its pictures:
 * - row: three or four whole screens side by side (a swipeable strip on phones)
 * - feature: one big picture, the rest stacked beside it
 * - mosaic: many mixed screens and cards in columns
 * - pair: two pictures, large, side by side
 */
export type ChapterLayout = 'row' | 'feature' | 'mosaic' | 'pair'

export type Chapter = {
  id: string
  title: string
  body: string
  tone: Tone
  shots: Shot[]
  layout: ChapterLayout
}
