import clsx from 'clsx'
import type { Chapter as ChapterData, ChapterLayout } from '@/content/types'
import { toneBar } from '@/lib/tone-classes'
import { Reveal } from './reveal'
import { ScrollStrip } from './scroll-strip'
import { Shot } from './shot'

/**
 * `sizes` per layout, matching the rendered widths. From 1024px the chapter
 * column grows with the screen (no page cap); the phone screens are
 * capped at 340px and cards at their natural size / 2.6 (up to ~430px), inside a tile.
 */
function sizesFor(layout: ChapterLayout, count: number, role: 'lead' | 'rest' = 'rest'): string {
  switch (layout) {
    case 'row':
      // Grid columns of at least 170px: three shots are ~227–259px wide from 1024px,
      // four are ~170–188px; between 640 and 1023px three fit across, four wrap.
      return count >= 4
        ? '(min-width: 1440px) 340px, (min-width: 1024px) 190px, (min-width: 820px) 23vw, (min-width: 640px) 30vw, 68vw'
        : '(min-width: 1440px) 430px, (min-width: 1024px) 260px, (min-width: 640px) 30vw, 68vw'
    case 'feature':
      return role === 'lead'
        ? '(min-width: 1440px) 430px, (min-width: 1024px) 340px, (min-width: 768px) 42vw, 88vw'
        : '(min-width: 1440px) 430px, (min-width: 1024px) 370px, (min-width: 768px) 46vw, 88vw'
    case 'mosaic':
      return '(min-width: 1440px) 430px, (min-width: 1024px) 260px, (min-width: 640px) 45vw, 88vw'
    case 'pair':
      return '(min-width: 1440px) 430px, (min-width: 1024px) 340px, (min-width: 640px) 45vw, 88vw'
  }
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
        <ScrollStrip
          label={`${title}: pictures`}
          className="-mx-5 mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 sm:mx-0 sm:grid sm:grid-cols-[repeat(auto-fit,minmax(170px,1fr))] sm:gap-6 sm:overflow-visible sm:px-0 sm:pb-0"
        >
          {shots.map((s) => (
            <Reveal key={s.src} className="w-[68vw] max-w-[280px] shrink-0 snap-center sm:w-auto sm:max-w-none">
              <Shot shot={s} sizes={sizesFor('row', shots.length)} tone={tone} />
            </Reveal>
          ))}
        </ScrollStrip>
      ) : layout === 'feature' ? (
        <div className={clsx('mt-10 grid items-start gap-10', rest.length > 0 && 'md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]')}>
          <Reveal>
            <Shot shot={lead} sizes={sizesFor('feature', shots.length, 'lead')} tone={tone} />
          </Reveal>
          {rest.length > 0 ? (
            <div className="grid gap-10">
              {rest.map((s) => (
                <Reveal key={s.src}>
                  <Shot shot={s} sizes={sizesFor('feature', shots.length)} tone={tone} />
                </Reveal>
              ))}
            </div>
          ) : null}
        </div>
      ) : layout === 'mosaic' ? (
        <div className="mt-10 gap-6 sm:columns-2 lg:columns-3">
          {shots.map((s) => (
            <Reveal key={s.src} className="mb-10 break-inside-avoid">
              <Shot shot={s} sizes={sizesFor('mosaic', shots.length)} tone={tone} />
            </Reveal>
          ))}
        </div>
      ) : (
        <div className="mt-10 grid items-center gap-10 sm:grid-cols-2">
          {shots.map((s) => (
            <Reveal key={s.src}>
              <Shot shot={s} sizes={sizesFor('pair', shots.length)} tone={tone} />
            </Reveal>
          ))}
        </div>
      )}
    </section>
  )
}
