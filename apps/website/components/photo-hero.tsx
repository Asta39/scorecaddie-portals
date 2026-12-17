import Image from 'next/image'
import clsx from 'clsx'
import type { ReactNode } from 'react'

/**
 * A full-width golf photo that fades into the page grey (look "B · Clubhouse"),
 * with white headline, lead and whatever goes below (sign-up, label).
 */
export function PhotoHero({
  photo,
  alt = '',
  title,
  lead,
  size,
  objectPosition = 'object-center',
  fade = 'normal',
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
  children?: ReactNode
}) {
  return (
    <section className={clsx('relative isolate overflow-hidden', size === 'home' ? 'min-h-[680px] sm:min-h-[760px]' : 'min-h-[520px]')}>
      {/* The LCP image on every page: `preload` replaces the `priority` prop deprecated in Next 16. */}
      <Image src={photo} alt={alt} fill preload sizes="100vw" className={clsx('-z-20 object-cover', objectPosition)} />
      {/* Darken the top for the header and text, then fade into the page. */}
      <div aria-hidden className={clsx(fade === 'deep' ? 'hero-fade-deep' : 'hero-fade', 'absolute inset-0 -z-10')} />
      <div
        className={clsx(
          'mx-auto flex max-w-site flex-col items-center px-5 text-center text-white',
          size === 'home' ? 'pb-44 pt-32 sm:pt-40' : 'pb-24 pt-28 sm:pb-28 sm:pt-36',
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
        <p className="hero-shadow mt-5 max-w-2xl text-[19px] leading-snug text-white/95 sm:text-[21px]">{lead}</p>
        <div className="mt-8 flex w-full flex-col items-center gap-4">{children}</div>
      </div>
    </section>
  )
}
