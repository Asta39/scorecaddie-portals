import Image from 'next/image'
import clsx from 'clsx'
import { Fragment, type CSSProperties } from 'react'
import type { FeatureSection as Section, Panel, Picture, Point, PicturedPoint } from '@/content/types'
import type { Tone } from '@/lib/tokens'
import { secondaryText, toneBg } from '@/lib/tone-classes'
import { Reveal } from './reveal'
import { ScrollStrip } from './scroll-strip'

/** Captures are 3x a 402pt-wide phone: a card is shown at its phone size or a little larger, never past this. */
const CARD_SCALE = 2.6

/** A card's own width on screen, capped. */
const cardWidth = (p: Picture, cap: number) => Math.min(cap, Math.round(p.width / CARD_SCALE))

/** A screen or card from the app: flat, its rounded corners from the file, a soft shadow. All below the fold, so lazy. */
function Pic({ p, sizes, className, style }: { p: Picture; sizes: string; className?: string; style?: CSSProperties }) {
  return (
    <Image
      src={p.src}
      alt={p.alt}
      width={p.width}
      height={p.height}
      sizes={sizes}
      loading="lazy"
      className={clsx(
        'h-auto',
        p.kind === 'screen' ? 'drop-shadow-[0_24px_40px_rgba(0,0,0,0.18)]' : 'drop-shadow-[0_16px_32px_rgba(0,0,0,0.14)]',
        className,
      )}
      style={style}
    />
  )
}

/** A card at its own width, never wider than its column. */
function CardPic({ p, cap, sizes, className }: { p: Picture; cap: number; sizes: string; className?: string }) {
  return <Pic p={p} sizes={sizes} className={clsx('w-full', className)} style={{ maxWidth: `${cardWidth(p, cap)}px` }} />
}

/** Eyebrow, headline and body. The h2 carries the section's id and clears the header pill when linked to. */
function Heading({ s, centred }: { s: Section; centred?: boolean }) {
  return (
    <div className={clsx(centred && 'text-center')}>
      <p className="text-[17px] font-semibold text-brand-text sm:text-[19px]">{s.eyebrow}</p>
      <h2 id={s.id} className="mt-2 scroll-mt-24 text-balance text-[40px] font-bold leading-[1.08] tracking-[-0.025em] sm:text-[56px]">
        {s.title}
      </h2>
      <p
        className={clsx(
          'mt-4 text-pretty text-[19px] leading-snug text-ink2 sm:text-[21px]',
          centred ? 'mx-auto max-w-[640px]' : 'max-w-[34rem]',
        )}
      >
        <Nobreak text={s.body} />
      </p>
    </div>
  )
}

/** Text with "M-Pesa" kept on one line: browsers break after a hyphen. */
function Nobreak({ text }: { text: string }) {
  const parts = text.split('M-Pesa')
  return (
    <>
      {parts.map((part, i) => (
        <Fragment key={i}>
          {i > 0 ? <span className="whitespace-nowrap">M-Pesa</span> : null}
          {part}
        </Fragment>
      ))}
    </>
  )
}

/** A point: a short bold lead-in and one line. On a tone wash the line takes the darker grey, to keep 4.5:1. */
function PointText({ p, tone, size = 'md', className }: { p: Point; tone?: Tone; size?: 'md' | 'lg'; className?: string }) {
  return (
    <div className={className}>
      <h3 className={clsx('font-semibold leading-tight tracking-[-0.01em]', size === 'lg' ? 'text-[22px] sm:text-[24px]' : 'text-[19px]')}>{p.title}</h3>
      <p className={clsx('mt-1.5 text-pretty text-[17px] leading-snug', secondaryText(tone))}>
        <Nobreak text={p.line} />
      </p>
    </div>
  )
}

/** Points as a list, each over a hairline: down the side of a split, or in columns as a spec strip. */
function Points({ points, className }: { points: Point[]; className?: string }) {
  return (
    <ul className={className}>
      {points.map((p) => (
        <li key={p.title} className="border-t border-sep pt-5">
          <PointText p={p} />
        </li>
      ))}
    </ul>
  )
}

/** A tinted stage that pictures sit on. */
const stageClass = (tone?: Tone) => clsx('rounded-tile bg-card sm:rounded-[40px]', tone && toneBg[tone])

const SPLIT_SCREEN = '(min-width: 1536px) 340px, (min-width: 640px) 300px, 260px'
const SPLIT_CARD = '(min-width: 1536px) 420px, (min-width: 640px) 380px, calc(100vw - 80px)'
const BESIDE_CARD = '(min-width: 640px) 320px, calc(100vw - 80px)'

/** Text and points on one side, the stage on the other (the picture side wider); text, points, then picture below 1024px. */
function Split({ s }: { s: Extract<Section, { layout: 'split' }> }) {
  const pictureLeft = s.side === 'left'
  const beside = s.beside ?? []
  return (
    <div
      className={clsx(
        'grid items-center gap-12 lg:gap-16',
        pictureLeft ? 'lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]' : 'lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]',
      )}
    >
      <Reveal className={clsx(pictureLeft && 'lg:order-2')}>
        <Heading s={s} />
        <Points points={s.points} className="mt-10 grid max-w-[34rem] gap-6 sm:grid-cols-2 sm:gap-x-8 lg:grid-cols-1" />
      </Reveal>
      <Reveal className={clsx(pictureLeft && 'lg:order-1')}>
        <div
          className={clsx(
            stageClass(s.tone),
            'flex flex-col items-center px-5 py-12 sm:px-10 sm:py-16',
            beside.length > 0 && 'gap-8 xl:flex-row xl:justify-center xl:gap-10',
          )}
        >
          <div className="flex w-full flex-col items-center xl:w-auto">
            <Pic p={s.main} sizes={SPLIT_SCREEN} className="w-full max-w-[260px] sm:max-w-[300px] 2xl:max-w-[340px]" />
            {s.float ? (
              <CardPic p={s.float} cap={420} sizes={SPLIT_CARD} className="relative -mt-16 sm:-mt-20 sm:w-[380px] 2xl:w-[420px]" />
            ) : null}
          </div>
          {beside.length > 0 ? (
            <div className="flex w-full flex-col items-center gap-6 sm:flex-row sm:items-start sm:justify-center xl:w-auto xl:flex-col xl:items-center">
              {beside.map((p) => (
                <CardPic key={p.src} p={p} cap={320} sizes={BESIDE_CARD} />
              ))}
            </div>
          ) : null}
        </div>
      </Reveal>
    </div>
  )
}

const SPOT_SCREEN = '(min-width: 1536px) 380px, (min-width: 1024px) 340px, (min-width: 640px) 300px, 280px'

/** Centred text, two or three big screens on one stage, then a spec strip: the points in columns. Phones get the points before the screens. */
function Spotlight({ s }: { s: Extract<Section, { layout: 'spotlight' }> }) {
  const three = s.pictures.length === 3
  return (
    <div className="flex flex-col">
      <Reveal>
        <Heading s={s} centred />
      </Reveal>
      <Reveal className="order-3 mt-12 lg:order-2">
        <div
          className={clsx(
            stageClass(s.tone),
            'flex flex-col items-center gap-10 px-5 py-12 sm:px-10 sm:py-16',
            three ? 'lg:flex-row lg:items-start lg:justify-center lg:gap-10 xl:gap-14' : 'sm:flex-row sm:items-start sm:justify-center sm:gap-8 lg:gap-16',
          )}
        >
          {s.pictures.map((p) => (
            <Pic key={p.src} p={p} sizes={SPOT_SCREEN} className={clsx('w-full max-w-[280px] sm:max-w-[300px]', three ? 'lg:min-w-0 lg:flex-1 2xl:max-w-[360px]' : 'lg:max-w-[340px] 2xl:max-w-[380px]')} />
          ))}
        </div>
      </Reveal>
      <Reveal className="order-2 mt-10 lg:order-3 lg:mt-14">
        <Points
          points={s.points}
          className={clsx('grid gap-6 sm:grid-cols-2 sm:gap-x-8 lg:gap-x-10', s.points.length === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3')}
        />
      </Reveal>
    </div>
  )
}

const STAGE_SCREEN = '(min-width: 1536px) 320px, (min-width: 1280px) 280px, 260px'
const STAGE_CARD = '(min-width: 640px) 380px, calc(100vw - 80px)'

/**
 * Centred text over one tinted stage, each picture with its point above it. Subgrid rows keep the
 * pictures' tops level however long the lines run. Two columns from 768px (an odd last one centred),
 * all in one row from 1024px (four from 1280px).
 */
function Stage({ s }: { s: Extract<Section, { layout: 'stage' }> }) {
  const four = s.items.length === 4
  return (
    <>
      <Reveal>
        <Heading s={s} centred />
      </Reveal>
      <Reveal className="mt-12">
        <div className={clsx(stageClass(s.tone), 'px-5 py-12 sm:px-10 sm:py-16')}>
          <ul
            className={clsx(
              'grid gap-x-8 gap-y-14 md:grid-cols-2',
              four ? 'xl:grid-cols-4' : s.items.length === 3 ? 'lg:grid-cols-3' : '',
            )}
          >
            {s.items.map((item) => (
              <li
                key={item.picture.src}
                className={clsx(
                  'row-span-2 grid grid-rows-subgrid justify-items-center gap-6 md:odd:last:col-span-2',
                  four ? 'xl:odd:last:col-span-1' : 'lg:odd:last:col-span-1',
                )}
              >
                <PointText p={item} tone={s.tone} className="max-w-[300px] text-center" />
                <StagePic item={item} />
              </li>
            ))}
          </ul>
        </div>
      </Reveal>
    </>
  )
}

function StagePic({ item }: { item: PicturedPoint }) {
  const p = item.picture
  return p.kind === 'screen' ? (
    <Pic p={p} sizes={STAGE_SCREEN} className="w-full max-w-[260px] self-start xl:max-w-[280px] 2xl:max-w-[320px]" />
  ) : (
    <CardPic p={p} cap={380} sizes={STAGE_CARD} className="self-center" />
  )
}

const STRIP_SCREEN = '(min-width: 640px) 260px, 240px'
const STRIP_CARD = '(min-width: 640px) 300px, 260px'

/**
 * Text, then a row of tinted tiles running out to the screen's sides: a point at the top of each,
 * its picture rising out of the bottom edge. It swipes on phones; from 640px buttons page it while it doesn't fit.
 */
function Strip({ s }: { s: Extract<Section, { layout: 'strip' }> }) {
  return (
    <>
      <Reveal>
        <Heading s={s} />
      </Reveal>
      <Reveal className="mt-12">
        <ScrollStrip
          label={`${s.eyebrow}: pictures`}
          controls
          className="-mx-gutter flex snap-x snap-mandatory scroll-px-gutter gap-5 overflow-x-auto px-gutter pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {s.items.map((item) => (
            <article
              key={item.picture.src}
              className={clsx(
                stageClass(s.tone),
                'flex w-[min(85vw,320px)] shrink-0 snap-start flex-col overflow-hidden px-4 pt-7 sm:w-[320px] sm:px-8 sm:pt-9 2xl:w-[340px]',
              )}
            >
              <PointText p={item} tone={s.tone} className="px-2 sm:px-0" />
              <div className={clsx('mt-8 flex flex-1 justify-center', item.picture.kind === 'screen' ? 'items-end' : 'items-center pb-8')}>
                {item.picture.kind === 'screen' ? (
                  <Pic p={item.picture} sizes={STRIP_SCREEN} className="w-full max-w-[240px] translate-y-6 sm:max-w-[260px]" />
                ) : (
                  <CardPic p={item.picture} cap={300} sizes={STRIP_CARD} />
                )}
              </div>
            </article>
          ))}
        </ScrollStrip>
      </Reveal>
    </>
  )
}

const BENTO_SCREEN = '(min-width: 1536px) 280px, 240px'
const BENTO_CARD = '(min-width: 640px) 360px, calc(100vw - 80px)'

/** Text over 2–4 tiles, each a point with its picture rising out of the bottom edge. */
function Bento({ s }: { s: Extract<Section, { layout: 'bento' }> }) {
  return (
    <>
      <Reveal>
        <Heading s={s} />
      </Reveal>
      <ul className={clsx('mt-12 grid gap-5 md:grid-cols-2', s.tiles.length === 4 && 'xl:grid-cols-4', s.tiles.length === 3 && 'xl:grid-cols-3')}>
        {s.tiles.map((t) => (
          <li key={t.title}>
            <Reveal className="h-full">
              <div className={clsx(stageClass(t.tone), 'flex h-full flex-col overflow-hidden px-5 pt-8 sm:px-8 sm:pt-9 xl:px-5 2xl:px-8')}>
                <PointText p={t} tone={t.tone} size="lg" />
                <div className={clsx('mt-8 flex flex-1 justify-center', t.picture.kind === 'screen' ? 'items-end' : 'items-center pb-8')}>
                  {t.picture.kind === 'screen' ? (
                    <Pic p={t.picture} sizes={BENTO_SCREEN} className="w-full max-w-[240px] translate-y-6 2xl:max-w-[280px]" />
                  ) : (
                    <CardPic p={t.picture} cap={360} sizes={BENTO_CARD} />
                  )}
                </div>
              </div>
            </Reveal>
          </li>
        ))}
      </ul>
    </>
  )
}

const PAIRED_CARD = '(min-width: 640px) 430px, calc(100vw - 80px)'

/**
 * /clubs: a split (text and points beside a stage with the app picture), then the dashboard panels that feed it.
 * The first panel sits under the stage's side, a second one opposite, so the eye runs from the app down to its source.
 */
function Paired({ s }: { s: Extract<Section, { layout: 'paired' }> }) {
  const pictureLeft = s.side === 'left'
  return (
    <>
      <div
        className={clsx(
          'grid items-center gap-12 lg:gap-16',
          pictureLeft ? 'lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]' : 'lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]',
        )}
      >
        <Reveal className={clsx(pictureLeft && 'lg:order-2')}>
          <Heading s={s} />
          <Points points={s.points} className="mt-10 grid max-w-[34rem] gap-6 sm:grid-cols-2 sm:gap-x-8 lg:grid-cols-1" />
        </Reveal>
        <Reveal className={clsx(pictureLeft && 'lg:order-1')}>
          <div className={clsx(stageClass(s.tone), 'flex flex-col items-center px-5 py-12 sm:px-10 sm:py-16')}>
            {s.main.kind === 'screen' ? (
              <Pic p={s.main} sizes={SPLIT_SCREEN} className="w-full max-w-[260px] sm:max-w-[300px] 2xl:max-w-[340px]" />
            ) : (
              <CardPic p={s.main} cap={430} sizes={PAIRED_CARD} />
            )}
          </div>
        </Reveal>
      </div>
      <div className="mt-10 flex flex-col gap-10 lg:mt-14 lg:gap-12">
        {s.panels.map((p, i) => (
          <DashboardPanel key={p.src} p={p} end={(i % 2 === 0) !== pictureLeft} />
        ))}
      </div>
    </>
  )
}

/** Panels are 2x captures of a desktop page: shown at 90% of their page size at most, and never under 80% (they scroll sideways instead). */
const PANEL_MAX = 0.45
const PANEL_MIN = 0.4

/**
 * A piece of the club dashboard, floating like the app's cards: rounded, a soft shadow, a hairline edge, and a
 * white label above it saying it's the club's side. On a narrow screen it scrolls sideways so its text stays readable.
 */
function DashboardPanel({ p, end }: { p: Panel; end: boolean }) {
  const max = Math.round(p.width * PANEL_MAX)
  const min = Math.round(p.width * PANEL_MIN)
  return (
    <Reveal className={clsx('flex justify-center', end ? 'lg:justify-end' : 'lg:justify-start')}>
      <figure className="w-full min-w-0" style={{ maxWidth: `${max}px` }}>
        <figcaption className="mb-3 flex flex-wrap items-baseline gap-x-2 px-1 text-[15px] leading-snug">
          <span className="font-semibold text-brand-text">{p.from ?? 'From your club’s dashboard'}</span>
          <span className="text-ink2">{p.label}</span>
        </figcaption>
        <div
          role="region"
          aria-label={`${p.label}, ${(p.from ?? 'from your club’s dashboard').replace(/^From/, 'from')}`}
          tabIndex={0}
          className="overflow-x-auto rounded-[18px] bg-white shadow-[0_24px_60px_-12px_rgba(0,0,0,0.22)] ring-1 ring-black/[0.07] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand sm:rounded-[22px]"
        >
          <Image
            src={p.src}
            alt={p.alt}
            width={p.width}
            height={p.height}
            sizes={`${max}px`}
            loading="lazy"
            className="block h-auto w-full"
            style={{ minWidth: `${min}px` }}
          />
        </div>
        {/* Below 768px every panel is wider than the screen; to 1024px only the widest are. The darker grey keeps 4.5:1 in the panel's shadow. */}
        <p aria-hidden className={clsx('mt-3 px-1 text-[13px] text-ink2-wash', min > 712 ? 'lg:hidden' : 'md:hidden')}>
          Swipe to see the rest <span>→</span>
        </p>
      </figure>
    </Reveal>
  )
}

/** One feature of the app: a section named by its h2, laid out as the content says. */
export function FeatureSection({ section: s }: { section: Section }) {
  return (
    <section aria-labelledby={s.id} className="px-gutter py-16 sm:py-24 lg:py-28">
      {s.layout === 'split' ? <Split s={s} /> : null}
      {s.layout === 'spotlight' ? <Spotlight s={s} /> : null}
      {s.layout === 'stage' ? <Stage s={s} /> : null}
      {s.layout === 'strip' ? <Strip s={s} /> : null}
      {s.layout === 'bento' ? <Bento s={s} /> : null}
      {s.layout === 'paired' ? <Paired s={s} /> : null}
    </section>
  )
}
