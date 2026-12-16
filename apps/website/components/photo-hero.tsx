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
  children,
}: {
  photo: string
  alt?: string
  title: ReactNode
  lead: string
  size: 'home' | 'page'
  children?: ReactNode
}) {
  return (
    <section className={clsx('relative isolate overflow-hidden', size === 'home' ? 'min-h-[680px] sm:min-h-[760px]' : 'min-h-[560px]')}>
      <Image src={photo} alt={alt} fill priority sizes="100vw" className="-z-20 object-cover" />
      {/* Darken the top for the header and text, then fade into the page. */}
      <div aria-hidden className="hero-fade absolute inset-0 -z-10" />
      <div className="mx-auto flex max-w-site flex-col items-center px-5 pb-44 pt-32 text-center text-white sm:pt-40">
        <h1 className="hero-shadow text-[44px] font-bold leading-[1.04] tracking-[-0.03em] sm:text-[72px]">{title}</h1>
        <p className="hero-shadow mt-5 max-w-2xl text-[19px] leading-snug text-white/95 sm:text-[21px]">{lead}</p>
        <div className="mt-8 flex w-full flex-col items-center gap-4">{children}</div>
      </div>
    </section>
  )
}
