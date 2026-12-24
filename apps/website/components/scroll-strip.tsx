'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import clsx from 'clsx'

/**
 * A row that scrolls sideways on phones and is a plain grid from 640px.
 * While it scrolls it is a labelled region keyboard users can focus and
 * scroll with the arrow keys; when everything fits it is not a tab stop.
 * Starts focusable so it still works before (or without) JavaScript.
 * controls: previous and next buttons under the row from 640px, for a mouse
 * on a row that still scrolls there (phones swipe). They keep their space
 * when the row fits, so nothing jumps after it loads.
 */
export function ScrollStrip({
  label,
  className,
  controls = false,
  children,
}: {
  label: string
  className?: string
  controls?: boolean
  children: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [scrolls, setScrolls] = useState(true)
  const [ends, setEnds] = useState({ start: true, end: false })

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const check = () => {
      setScrolls(el.scrollWidth > el.clientWidth + 1)
      setEnds({ start: el.scrollLeft <= 1, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 1 })
    }
    check()
    const ro = new ResizeObserver(check)
    ro.observe(el)
    if (controls) el.addEventListener('scroll', check, { passive: true })
    return () => {
      ro.disconnect()
      el.removeEventListener('scroll', check)
    }
  }, [controls])

  const row = (
    <div
      ref={ref}
      role={scrolls ? 'region' : undefined}
      aria-label={scrolls ? label : undefined}
      tabIndex={scrolls ? 0 : undefined}
      className={className}
    >
      {children}
    </div>
  )
  if (!controls) return row

  const page = (dir: 1 | -1) => {
    const el = ref.current
    if (!el) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: reduce ? 'auto' : 'smooth' })
  }
  const button =
    'flex h-11 w-11 items-center justify-center rounded-full bg-card text-[24px] leading-none text-ink transition-[background-color,opacity] hover:bg-[#E8E8ED] disabled:opacity-40'

  return (
    <div>
      {row}
      <div className={clsx('mt-6 hidden justify-end gap-3 sm:flex', !scrolls && 'invisible')}>
        <button type="button" aria-label={`${label}: previous`} disabled={ends.start} onClick={() => page(-1)} className={button}>
          <span aria-hidden className="-mt-0.5">‹</span>
        </button>
        <button type="button" aria-label={`${label}: next`} disabled={ends.end} onClick={() => page(1)} className={button}>
          <span aria-hidden className="-mt-0.5">›</span>
        </button>
      </div>
    </div>
  )
}
