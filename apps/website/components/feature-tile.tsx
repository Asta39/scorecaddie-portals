import Image from 'next/image'
import clsx from 'clsx'
import type { Tone } from '@/lib/tokens'
import { toneBg } from '@/lib/tone-classes'

export type Tile = { title: string; line: string; image: string; alt: string; width: number; height: number; tone?: Tone }

/** A rounded tile with a card cut out of the app rising from its bottom edge. */
export function FeatureTile({ tile }: { tile: Tile }) {
  return (
    <article
      className={clsx(
        'relative flex h-[420px] flex-col overflow-hidden rounded-tile p-6',
        tile.tone ? `bg-card ${toneBg[tile.tone]} text-ink` : 'bg-card text-ink',
      )}
    >
      <h3 className="text-[22px] font-semibold tracking-tight">{tile.title}</h3>
      <p className="mt-1 text-[17px] text-ink2">{tile.line}</p>
      <div className="relative mt-auto -mb-10 flex justify-center">
        <Image
          src={tile.image}
          alt={tile.alt}
          width={tile.width}
          height={tile.height}
          sizes="(min-width: 1024px) 320px, (min-width: 640px) 45vw, 88vw"
          className="h-auto w-full max-w-[340px] drop-shadow-[0_18px_30px_rgba(0,0,0,0.18)]"
        />
      </div>
    </article>
  )
}
