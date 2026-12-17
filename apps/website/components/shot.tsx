import Image from 'next/image'
import clsx from 'clsx'
import type { Shot as ShotData } from '@/content/types'
import type { Tone } from '@/lib/tokens'
import { toneBg } from '@/lib/tone-classes'

/** Captures are 3x a 402pt-wide phone; show a card at its phone size or a little larger. */
const CARD_SCALE = 2.6

/**
 * One picture from the app with its caption.
 * A screen is shown as itself (its rounded corners are in the file, no drawn frame);
 * a card sits on a white tile washed with the chapter's tone.
 */
export function Shot({
  shot,
  sizes,
  tone,
  priority = false,
  className,
}: {
  shot: ShotData
  sizes: string
  tone?: Tone
  /** Above the fold: load straight away (Next 16 deprecates `priority` on Image; this maps to loading="eager"). */
  priority?: boolean
  className?: string
}) {
  const image = (
    <Image
      src={shot.src}
      alt={shot.alt}
      width={shot.width}
      height={shot.height}
      sizes={sizes}
      loading={priority ? 'eager' : undefined}
      className={clsx(
        'h-auto w-full',
        shot.kind === 'screen'
          ? 'drop-shadow-[0_18px_36px_rgba(0,0,0,0.16)]'
          : 'drop-shadow-[0_14px_26px_rgba(0,0,0,0.14)]',
      )}
      style={shot.kind === 'card' ? { maxWidth: `${Math.round(shot.width / CARD_SCALE)}px` } : undefined}
    />
  )

  return (
    <figure className={clsx('flex flex-col items-center', className)}>
      {shot.kind === 'screen' ? (
        <div className="w-full max-w-[280px] sm:max-w-[340px]">{image}</div>
      ) : (
        <div className={clsx('flex w-full justify-center rounded-tile bg-card p-5 sm:p-8', tone && toneBg[tone])}>{image}</div>
      )}
      <figcaption className="mt-3 max-w-[36ch] text-center text-[15px] leading-snug text-ink2">{shot.caption}</figcaption>
    </figure>
  )
}
