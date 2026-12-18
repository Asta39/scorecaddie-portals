import type { Tone } from '@/lib/tokens'

/**
 * A picture from the app on a feature page (/golfers, /coaches, /clubs). `screen` is a whole capture (its rounded
 * corners are already in the file); `card` is a card cut out of one, shown on a tile; `panel` is a piece of the
 * club dashboard (a desktop page, 2x), only on /clubs. It has no caption: the point beside or above it says what
 * it shows. width and height are the file's pixels (tests/content.test.ts checks them).
 */
export type Picture = {
  src: string
  alt: string
  kind: 'screen' | 'card' | 'panel'
  width: number
  height: number
}

/**
 * A piece of the club dashboard, shown under the app picture it feeds, with a short label saying what the office does there.
 * `from` names whose dashboard it is when that isn't the member's own club (reciprocal play: the partner's pro shop).
 */
export type Panel = Picture & { kind: 'panel'; label: string; from?: string }

/** One detail of a feature: a short bold lead-in (an h3) and one sentence. */
export type Point = { title: string; line: string }

/** A point with the picture that proves it. */
export type PicturedPoint = Point & { picture: Picture }

export type BentoTile = PicturedPoint & { tone?: Tone }

type FeatureBase = {
  /** The h2's id, so a link can land on it. */
  id: string
  /** The feature's name, small above the headline. */
  eyebrow: string
  /** A few words on why it matters. */
  title: string
  body: string
}

/**
 * One feature, laid out so neighbours differ:
 * - split: the text and its points beside a tinted stage with a screen (and a card floating over it, or cards beside it);
 * - spotlight: centred text over 2–3 big screens, then a spec strip of points in columns;
 * - stage: centred text over one tinted stage of 2–4 pictures, each with its point above it;
 * - strip: a row of tinted tiles, each a point over its picture, that swipes sideways when it doesn't fit;
 * - bento: a grid of 2–4 tiles, each a titled point with its picture;
 * - paired (/clubs): a split with the app picture, then the 1–3 dashboard panels that feed it.
 * Below 1024px every section stacks to text, points, then pictures.
 */
export type FeatureSection =
  | (FeatureBase & { layout: 'split'; side: 'left' | 'right'; tone: Tone; main: Picture; float?: Picture; beside?: Picture[]; points: Point[] })
  | (FeatureBase & { layout: 'spotlight'; tone: Tone; pictures: Picture[]; points: Point[] })
  | (FeatureBase & { layout: 'stage'; tone: Tone; items: PicturedPoint[] })
  | (FeatureBase & { layout: 'strip'; tone?: Tone; items: PicturedPoint[] })
  | (FeatureBase & { layout: 'bento'; tiles: BentoTile[] })
  | (FeatureBase & { layout: 'paired'; side: 'left' | 'right'; tone: Tone; main: Picture; panels: Panel[]; points: Point[] })

/** Every point a section makes, wherever its layout puts them. */
export function pointsOf(s: FeatureSection): Point[] {
  switch (s.layout) {
    case 'split':
    case 'spotlight':
    case 'paired':
      return s.points
    case 'stage':
    case 'strip':
      return s.items
    case 'bento':
      return s.tiles
  }
}

/** Every picture a section shows, in page order. */
export function picturesOf(s: FeatureSection): Picture[] {
  switch (s.layout) {
    case 'split':
      return [s.main, ...(s.float ? [s.float] : []), ...(s.beside ?? [])]
    case 'spotlight':
      return s.pictures
    case 'stage':
    case 'strip':
      return s.items.map((i) => i.picture)
    case 'bento':
      return s.tiles.map((t) => t.picture)
    case 'paired':
      return [s.main, ...s.panels]
  }
}
