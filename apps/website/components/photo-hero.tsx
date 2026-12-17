import Image from 'next/image'
import clsx from 'clsx'
import type { ReactNode } from 'react'

/**
 * A full-width golf photo that fades into the page (look "B · Clubhouse"),
 * with white headline, lead and whatever goes below (sign-up, label).
 * figure: the hero's subject (the home page's iPhone), last in the column, so it rises out of the
 * photo and through the fade into the page.
 */
export function PhotoHero({
  photo,
  alt = '',
  title,
  lead,
  size,
  objectPosition = 'object-center',
  fade = 'normal',
  figure,
  children,
}: {
  photo: string
  alt?: string
  title: ReactNode
  lead: string
  size: 'home' | 'page'
  /** Tailwind object-position class, to keep the photo's subject in a narrow crop. */
  objectPosition?: string
  /** 'deep' for a bright photo, so the white text keeps 4.5:1 (see .hero-fade-deep). */
  fade?: 'normal' | 'deep'
  figure?: ReactNode
  children?: ReactNode
}) {
  return (
    <section className={clsx('relative isolate overflow-hidden', size === 'home' ? 'min-h-[680px] sm:min-h-[760px]' : 'min-h-[520px]')}>
      {/* The LCP image on every page (by area, even under the home iPhone): `preload` replaces the `priority` prop
          deprecated in Next 16. Under a figure the photo stops 16px short of the section's fractional bottom edge,
          where the fades are already solid white, so its last partial pixel row can't show as a grey line. */}
      <div className={clsx('absolute inset-x-0 top-0 -z-20', figure ? 'bottom-4' : 'bottom-0')}>
        <Image src={photo} alt={alt} fill preload sizes="100vw" className={clsx('object-cover', objectPosition)} />
      </div>
      {/* Darken the top for the header and text, then fade into the page. */}
      <div aria-hidden className={clsx(fade === 'deep' ? 'hero-fade-deep' : 'hero-fade', 'absolute inset-0 -z-10')} />
      {figure ? (
        // A long, eased fade to the white page under the figure, so the photo has no visible last edge.
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 -z-10 h-[40%] bg-[linear-gradient(180deg,rgba(255,255,255,0)_0%,rgba(255,255,255,.16)_30%,rgba(255,255,255,.5)_55%,rgba(255,255,255,.86)_78%,#fff_92%)]"
        />
      ) : null}
      <div
        className={clsx(
          'mx-auto flex max-w-site flex-col items-center px-5 text-center text-white',
          // With a figure, the bottom padding is room for its drop shadow, so the section edge never clips it.
          size === 'home' ? clsx('pt-32 sm:pt-40', figure ? 'pb-24 sm:pb-28' : 'pb-44') : 'pb-24 pt-28 sm:pb-28 sm:pt-36',
        )}
      >
        <h1
          className={clsx(
            'hero-shadow font-bold leading-[1.04] tracking-[-0.03em]',
            size === 'home' ? 'text-[44px] sm:text-[72px]' : 'text-[44px] sm:text-[64px]',
          )}
        >
          {title}
        </h1>
        {/* Solid white over the taller home hero: at 95% the lead dips to 4.49:1 at 375 and 768. */}
        <p className={clsx('hero-shadow mt-5 max-w-2xl text-[19px] leading-snug sm:text-[21px]', figure ? 'text-white' : 'text-white/95')}>{lead}</p>
        <div className="mt-8 flex w-full flex-col items-center gap-4">{children}</div>
        {figure ? <div className="mt-10 flex w-full justify-center sm:mt-14">{figure}</div> : null}
      </div>
    </section>
  )
}
