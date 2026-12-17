import Image from 'next/image'
import Link from 'next/link'
import clsx from 'clsx'
import type { CSSProperties } from 'react'
import { Reveal } from '@/components/reveal'
import { clubsLine, roleLinks, type HomePicture, type HomeSection as Section, type HomeTile } from '@/content/home'
import { secondaryText, toneBg } from '@/lib/tone-classes'

/** A card or screen from the app: flat, with its rounded corners from the file and a soft shadow. Always lazy: all below the fold. */
function Picture({ p, sizes, className, style }: { p: HomePicture; sizes: string; className?: string; style?: CSSProperties }) {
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

/** Eyebrow, headline and copy. The eyebrow names the activity; the h2 carries the section's id. */
function Heading({ s, centred, onWash }: { s: Section; centred?: boolean; onWash?: boolean }) {
  return (
    <div className={clsx(centred && 'text-center')}>
      <p className={clsx('text-[17px] font-semibold sm:text-[19px]', onWash ? 'text-brand-text-wash' : 'text-brand-text')}>{s.eyebrow}</p>
      <h2 id={s.id} className="mt-2 scroll-mt-28 text-balance text-[40px] font-bold leading-[1.08] tracking-[-0.025em] sm:text-[56px]">
        {s.title}
      </h2>
      <p
        className={clsx(
          'mt-4 text-pretty text-[19px] leading-snug sm:text-[21px]',
          onWash ? 'text-ink2-wash' : 'text-ink2',
          centred ? 'mx-auto max-w-[640px]' : 'max-w-[34rem]',
        )}
      >
        {s.body}
      </p>
      {s.more ? (
        <p className="mt-5 text-[19px] sm:text-[21px]">
          <Link href={s.more.href} className={clsx('font-semibold hover:underline', onWash ? 'text-brand-text-wash' : 'text-brand-text')}>
            {s.more.text} <span aria-hidden>›</span>
          </Link>
        </p>
      ) : null}
    </div>
  )
}

/** Cards at about their size on a phone (captures are 3x): wide ones 420px, screens 280px. */
const CARD_SIZES = '(min-width: 1536px) 520px, (min-width: 640px) 420px, calc(100vw - 80px)'
const SCREEN_SIZES = '(min-width: 640px) 280px, 240px'

function Split({ s }: { s: Extract<Section, { layout: 'split' }> }) {
  const pictureLeft = s.side === 'left'
  return (
    <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
      <Reveal className={clsx(pictureLeft && 'lg:order-2')}>
        <Heading s={s} />
      </Reveal>
      <Reveal className={clsx(pictureLeft && 'lg:order-1')}>
        <div className={clsx('flex flex-col items-center rounded-tile bg-card px-5 py-10 sm:px-10 sm:py-14', s.tone && toneBg[s.tone])}>
          {s.main.kind === 'screen' ? (
            <Picture p={s.main} sizes={SCREEN_SIZES} className="w-[240px] sm:w-[280px]" />
          ) : (
            <Picture p={s.main} sizes={CARD_SIZES} className="w-full max-w-[420px] 2xl:max-w-[520px]" />
          )}
          {s.float ? <Picture p={s.float} sizes={s.float.sizes} className={clsx('relative', s.float.className)} /> : null}
        </div>
      </Reveal>
    </div>
  )
}

function Centre({ s }: { s: Extract<Section, { layout: 'centre' }> }) {
  return (
    <>
      <Reveal>
        <Heading s={s} centred />
      </Reveal>
      <Reveal className="mt-12">
        <div
          className={clsx(
            'flex flex-col items-center gap-8 rounded-tile bg-card px-5 py-10 sm:rounded-[40px] sm:px-10 sm:py-14 lg:flex-row lg:justify-center lg:gap-10',
            s.tone && toneBg[s.tone],
          )}
        >
          {s.pictures.map((p) => (
            <Picture key={p.src} p={p} sizes={CARD_SIZES} className="w-full max-w-[420px] 2xl:max-w-[520px]" />
          ))}
        </div>
      </Reveal>
    </>
  )
}

/** A bento tile: title and line at the top, the card rising out of its bottom edge (its lower corners tucked under). */
function Tile({ t }: { t: HomeTile }) {
  const p = t.picture
  // Tall cards (a story card) and small square ones are shown narrower than the wide ones, at about phone size.
  const width = t.tall ? 320 : p.width < 700 ? 240 : 400
  return (
    <article className={clsx('flex h-full flex-col overflow-hidden rounded-tile bg-card px-7 pt-8 sm:px-9 sm:pt-10', t.tone && toneBg[t.tone])}>
      <h3 className="text-[24px] font-semibold leading-tight tracking-[-0.015em] sm:text-[28px]">{t.title}</h3>
      <p className={clsx('mt-2 max-w-[30rem] text-[17px] leading-snug', secondaryText(t.tone))}>{t.line}</p>
      <div className="mt-8 flex flex-1 items-end justify-center">
        <Picture
          p={p}
          sizes={width === 400 ? '(min-width: 640px) 400px, calc(100vw - 96px)' : `${width}px`}
          className="translate-y-6"
          style={{ width: `min(100%, ${width}px)` }}
        />
      </div>
    </article>
  )
}

function Bento({ s }: { s: Extract<Section, { layout: 'bento' }> }) {
  return (
    <>
      <Reveal>
        <Heading s={s} />
      </Reveal>
      <div className="mt-10 grid gap-5 lg:grid-cols-2">
        {s.tiles.map((t) => (
          <Reveal key={t.title} className={clsx(t.tall && 'lg:col-start-2 lg:row-span-2 lg:row-start-1')}>
            <Tile t={t} />
          </Reveal>
        ))}
      </div>
    </>
  )
}

/** One big washed panel: centred text, then the cards in two staggered columns (one column below 1024px). */
function Panel({ s }: { s: Extract<Section, { layout: 'panel' }> }) {
  const half = Math.ceil(s.pictures.length / 2)
  const columns = [s.pictures.slice(0, half), s.pictures.slice(half)]
  return (
    <div className={clsx('rounded-tile bg-card px-5 py-14 sm:rounded-[40px] sm:px-12 sm:py-20', toneBg[s.tone])}>
      <Reveal>
        <Heading s={s} centred onWash />
      </Reveal>
      <div className="mx-auto mt-12 grid max-w-[900px] gap-6 2xl:max-w-[1100px] lg:grid-cols-2 lg:gap-8">
        {columns.map((col, i) => (
          <Reveal key={i} className={clsx('flex flex-col items-center gap-6 lg:gap-8', i === 1 && 'lg:mt-16')}>
            {col.map((p) => (
              <Picture key={p.src} p={p} sizes={CARD_SIZES} className="w-full max-w-[420px] 2xl:max-w-[520px]" />
            ))}
          </Reveal>
        ))}
      </div>
    </div>
  )
}

/** One thing you can do in ScoreCaddie: a section named by its h2, laid out as the content says. */
export function HomeSection({ section: s }: { section: Section }) {
  return (
    <section aria-labelledby={s.id} className="px-gutter py-14 sm:py-20 lg:py-24">
      {s.layout === 'split' ? <Split s={s} /> : null}
      {s.layout === 'centre' ? <Centre s={s} /> : null}
      {s.layout === 'bento' ? <Bento s={s} /> : null}
      {s.layout === 'panel' ? <Panel s={s} /> : null}
    </section>
  )
}

/** The two role deep dives as quiet links, and clubs in one line. */
export function HomeMore() {
  return (
    <nav aria-label="More about ScoreCaddie" className="px-gutter pb-20 pt-4 text-center sm:pb-24">
      <Reveal>
        <ul className="flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-12">
          {roleLinks.map(({ href, text }) => (
            <li key={href}>
              <Link href={href} className="text-[21px] font-semibold text-brand-text hover:underline">
                {text} <span aria-hidden>›</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mx-auto mt-6 max-w-xl text-[17px] text-ink2">{clubsLine}</p>
      </Reveal>
    </nav>
  )
}
