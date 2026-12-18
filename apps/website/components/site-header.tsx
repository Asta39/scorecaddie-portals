'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import clsx from 'clsx'
import { BrandMark } from './brand-mark'
import { notifyHref } from '@/lib/notify'

/**
 * A small pill floating at the top centre, holding only the logo, Golfers, Coaches, Clubs and Get notified.
 * With overPhoto it starts as smoky glass with white text on the hero photo and turns frosted white once the page scrolls.
 * signupOnPage: the page has a #get-notified sign-up; otherwise "Get notified" goes to the home page's closing panel.
 */
// Under 400px the links tighten (13px, less padding), and again under 360px, so the four links fit a 320px phone.
const itemClass = 'rounded-full px-3 py-1.5 text-[14px] transition-colors max-[399px]:px-2 max-[399px]:text-[13px] max-[359px]:px-1'

export function SiteHeader({ overPhoto = false, signupOnPage = false }: { overPhoto?: boolean; signupOnPage?: boolean }) {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  const light = overPhoto && !scrolled

  return (
    <header className="pointer-events-none fixed inset-x-0 top-2.5 z-50 flex justify-center px-3">
      <a href="#main" className="sr-only-focusable pointer-events-auto absolute left-4 top-1 rounded-full bg-card px-4 py-2 text-ink">
        Skip to content
      </a>
      <nav
        aria-label="Main"
        className={clsx(
          'pointer-events-auto inline-flex w-max max-w-full items-center gap-0.5 rounded-full py-1 pl-3.5 pr-1 transition-[background-color,box-shadow] duration-200 max-[359px]:gap-0 max-[359px]:pl-2.5',
          light ? 'nav-pill-photo' : 'nav-pill',
        )}
      >
        <div className="mr-2 shrink-0 max-[359px]:mr-1">
          <BrandMark light={light} compact size="small" />
        </div>
        <Link href="/golfers" className={clsx(itemClass, light ? 'text-white hover:bg-white/15' : 'text-ink hover:bg-black/5')}>
          Golfers
        </Link>
        <Link href="/coaches" className={clsx(itemClass, light ? 'text-white hover:bg-white/15' : 'text-ink hover:bg-black/5')}>
          Coaches
        </Link>
        <Link href="/clubs" className={clsx(itemClass, light ? 'text-white hover:bg-white/15' : 'text-ink hover:bg-black/5')}>
          Clubs
        </Link>
        <Link
          href={notifyHref(signupOnPage)}
          className={clsx(
            'ml-1 whitespace-nowrap rounded-full px-3.5 py-1.5 text-[14px] font-semibold max-[399px]:px-3 max-[399px]:text-[13px] max-[359px]:px-2.5',
            light ? 'bg-white text-ink' : 'bg-brand text-white',
          )}
        >
          Get notified
        </Link>
      </nav>
    </header>
  )
}
