import clsx from 'clsx'
import type { Chapter as ChapterData, ChapterLayout } from '@/content/types'
import { toneBar } from '@/lib/tone-classes'
import { Reveal } from './reveal'
import { Shot } from './shot'

/** `sizes` per layout, matching the column widths below (main column is ~810px from 1024px up). */
const SIZES: Record<ChapterLayout | 'featureLead', string> = {
  row: '(min-width: 1024px) 200px, (min-width: 640px) 30vw, 68vw',
  featureLead: '(min-width: 1024px) 340px, (min-width: 768px) 42vw, 88vw',
  feature: '(min-width: 1024px) 420px, (min-width: 768px) 50vw, 88vw',
  mosaic: '(min-width: 1024px) 260px, (min-width: 640px) 45vw, 88vw',
  pair: '(min-width: 1024px) 400px, (min-width: 640px) 45vw, 88vw',
}

/**
 * One chapter of a role page: a tone accent, a title, a line or two, then its
 * pictures in one of four layouts. With no pictures yet it is just the text.
 */
export function Chapter({ chapter }: { chapter: ChapterData }) {
  const { id, title, body, tone, shots, layout } = chapter
  const [lead, ...rest] = shots

  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-32 border-t border-sep py-14 first:border-t-0 sm:py-20 lg:scroll-mt-24">
      <Reveal>
        <span aria-hidden className={clsx('block h-1.5 w-12 rounded-full', toneBar[tone])} />
        <h2 id={`${id}-title`} className="mt-5 text-[34px] font-bold leading-tight tracking-[-0.025em] sm:text-[44px]">
          {title}
        </h2>
        <p className="mt-3 max-w-2xl text-[19px] leading-snug text-ink2">{body}</p>
      </Reveal>

      {shots.length === 0 ? null : layout === 'row' ? (
        // A swipeable strip on phones (the strip scrolls, never the page); a grid from 640px.
        <div
          role="region"
          aria-label={`${title}: pictures`}
          tabIndex={0}
          className="-mx-5 mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 sm:mx-0 sm:grid sm:grid-cols-[repeat(auto-fit,minmax(170px,1fr))] sm:gap-6 sm:overflow-visible sm:px-0 sm:pb-0"
        >
          {shots.map((s) => (
            <Reveal key={s.src} className="w-[68vw] max-w-[280px] shrink-0 snap-center sm:w-auto sm:max-w-none">
              <Shot shot={s} sizes={SIZES.row} tone={tone} />
            </Reveal>
          ))}
        </div>
      ) : layout === 'feature' ? (
        <div className={clsx('mt-10 grid items-start gap-10', rest.length > 0 && 'md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]')}>
          <Reveal>
            <Shot shot={lead} sizes={SIZES.featureLead} tone={tone} />
          </Reveal>
          {rest.length > 0 ? (
            <div className="grid gap-10">
              {rest.map((s) => (
                <Reveal key={s.src}>
                  <Shot shot={s} sizes={SIZES.feature} tone={tone} />
                </Reveal>
              ))}
            </div>
          ) : null}
        </div>
      ) : layout === 'mosaic' ? (
        <div className="mt-10 gap-6 sm:columns-2 lg:columns-3">
          {shots.map((s) => (
            <Reveal key={s.src} className="mb-10 break-inside-avoid">
              <Shot shot={s} sizes={SIZES.mosaic} tone={tone} />
            </Reveal>
          ))}
        </div>
      ) : (
        <div className="mt-10 grid items-center gap-10 sm:grid-cols-2">
          {shots.map((s) => (
            <Reveal key={s.src}>
              <Shot shot={s} sizes={SIZES.pair} tone={tone} />
            </Reveal>
          ))}
        </div>
      )}
    </section>
  )
}
