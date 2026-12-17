'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import clsx from 'clsx'
import { BrandMark } from './brand-mark'
import { notifyHref } from '@/lib/notify'

/**
 * Floats over the page. With overPhoto it starts as white text on the hero
 * photo and turns into a frosted bar once the page scrolls.
 * signupOnPage: the page has a #get-notified sign-up; otherwise "Get notified" goes to the home page's closing panel.
 */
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
    <header
      className={clsx(
        'fixed inset-x-0 top-0 z-50 transition-colors duration-200',
        light ? 'bg-transparent' : 'header-solid border-b border-sep',
      )}
    >
      <a href="#main" className="sr-only-focusable absolute left-4 top-3 rounded-full bg-card px-4 py-2 text-ink">
        Skip to content
      </a>
      <nav aria-label="Main" className="mx-auto flex h-14 max-w-site items-center gap-3 px-4 sm:gap-5 sm:px-5">
        <div className="mr-auto shrink-0">
          <BrandMark light={light} compact />
        </div>
        <Link href="/golfers" className={clsx('text-[14px] sm:text-[15px]', light ? 'text-white' : 'text-ink')}>
          Golfers
        </Link>
        <Link href="/coaches" className={clsx('text-[14px] sm:text-[15px]', light ? 'text-white' : 'text-ink')}>
          Coaches
        </Link>
        <Link
          href={notifyHref(signupOnPage)}
          className={clsx(
            'whitespace-nowrap rounded-full px-3 py-1 text-[14px] font-semibold sm:px-4 sm:py-1.5 sm:text-[15px]',
            light ? 'bg-white text-ink' : 'bg-brand text-white',
          )}
        >
          Get notified
        </Link>
      </nav>
    </header>
  )
}
