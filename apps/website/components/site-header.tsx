'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import clsx from 'clsx'
import { BrandMark } from './brand-mark'

/**
 * Floats over the page. With overPhoto it starts as white text on the hero
 * photo and turns into a frosted bar once the page scrolls.
 */
export function SiteHeader({ overPhoto = false }: { overPhoto?: boolean }) {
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
      <nav aria-label="Main" className="mx-auto flex h-14 max-w-site items-center gap-5 px-5">
        <div className="mr-auto">
          <BrandMark light={light} />
        </div>
        <Link href="/golfers" className={clsx('text-[15px]', light ? 'text-white' : 'text-ink')}>
          Golfers
        </Link>
        <Link href="/coaches" className={clsx('text-[15px]', light ? 'text-white' : 'text-ink')}>
          Coaches
        </Link>
        <a
          href="#get-notified"
          className={clsx(
            'hidden rounded-full px-4 py-1.5 text-[15px] font-semibold sm:inline-block',
            light ? 'bg-white text-ink' : 'bg-brand text-white',
          )}
        >
          Get notified
        </a>
      </nav>
    </header>
  )
}
