import Image from 'next/image'
import clsx from 'clsx'
import type { Tone } from '@/lib/tokens'
import { secondaryText, toneBg } from '@/lib/tone-classes'

/** The room under a two-line title and line in a 420px tile, so a tall card shows whole. */
const MAX_IMAGE_HEIGHT = 280

export type Tile = { title: string; line: string; image: string; alt: string; width: number; height: number; tone?: Tone }

/**
 * A rounded tile with a card cut out of the app rising from its bottom edge.
 * The card is shown whole: a tall one is scaled down to the room under the
 * text (keeping its shape) instead of being cut off by the tile.
 */
export function FeatureTile({ tile }: { tile: Tile }) {
  return (
    <article
      className={clsx(
        'relative flex h-[420px] flex-col overflow-hidden rounded-tile p-6',
        tile.tone ? `bg-card ${toneBg[tile.tone]} text-ink` : 'bg-card text-ink',
      )}
    >
      <h3 className="text-[22px] font-semibold tracking-tight">{tile.title}</h3>
      <p className={clsx('mt-1 text-[17px]', secondaryText(tile.tone))}>{tile.line}</p>
      <div className="relative mt-auto -mb-6 flex justify-center">
        <Image
          src={tile.image}
          alt={tile.alt}
          width={tile.width}
          height={tile.height}
          sizes="(min-width: 1024px) 320px, (min-width: 640px) 45vw, 88vw"
          className="h-auto drop-shadow-[0_18px_30px_rgba(0,0,0,0.18)]"
          // Width set up front (no shift as it loads): the tile's width, at most 340px,
          // and narrow enough that the card is no taller than MAX_IMAGE_HEIGHT.
          style={{ width: `min(100%, 340px, ${Math.floor((MAX_IMAGE_HEIGHT * tile.width) / tile.height)}px)` }}
        />
      </div>
    </article>
  )
}
