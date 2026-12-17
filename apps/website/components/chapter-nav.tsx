'use client'

import { useEffect, useRef, useState } from 'react'
import clsx from 'clsx'

/** A chapter counts as "in view" once its top passes this share of the window. */
const LINE = 0.3

/**
 * The page's chapters: a sticky list beside them from 1024px, a frosted row of
 * chips under the header on smaller screens. Marks the chapter in view.
 * Links are plain anchors, so it works before (and without) JavaScript.
 */
export function ChapterNav({ chapters }: { chapters: { id: string; title: string }[] }) {
  const [active, setActive] = useState<string | null>(null)
  const listRef = useRef<HTMLOListElement>(null)

  useEffect(() => {
    const sections = chapters.map((c) => document.getElementById(c.id)).filter((el): el is HTMLElement => el !== null)
    let frame = 0
    const update = () => {
      frame = 0
      const line = window.innerHeight * LINE
      let current: string | null = null
      for (const el of sections) if (el.getBoundingClientRect().top <= line) current = el.id
      setActive(current)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [chapters])

  // On phones, keep the active chip in sight within its row (the row scrolls, never the page).
  useEffect(() => {
    const list = listRef.current
    if (!list || !active || list.scrollWidth <= list.clientWidth) return
    const chip = list.querySelector<HTMLElement>(`a[href="#${active}"]`)
    if (!chip) return
    const left = chip.offsetLeft - list.offsetLeft
    if (left < list.scrollLeft || left + chip.offsetWidth > list.scrollLeft + list.clientWidth) {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      list.scrollTo({ left: left - 20, behavior: reduce ? 'auto' : 'smooth' })
    }
  }, [active])

  return (
    <nav aria-label="Chapters" className="chapter-bar sticky top-14 z-30 -mx-gutter border-b border-sep lg:top-24 lg:mx-0 lg:border-0">
      <p className="hidden pb-3 text-[13px] font-semibold uppercase tracking-[0.06em] text-ink2 lg:block">On this page</p>
      <ol ref={listRef} className="flex gap-2 overflow-x-auto px-gutter py-3 [scrollbar-width:none] lg:flex-col lg:gap-0.5 lg:overflow-visible lg:p-0">
        {chapters.map((c) => {
          const on = c.id === active
          return (
            <li key={c.id} className="shrink-0">
              <a
                href={`#${c.id}`}
                aria-current={on ? 'location' : undefined}
                onClick={() => setActive(c.id)}
                className={clsx(
                  'block whitespace-nowrap rounded-full px-4 py-2 text-[15px] transition-colors lg:-ml-3 lg:whitespace-normal lg:rounded-xl lg:px-3 lg:py-1.5',
                  on ? 'bg-brand font-semibold text-white lg:bg-card lg:text-brand-text' : 'bg-card text-ink lg:bg-transparent lg:text-ink2 lg:hover:text-ink',
                )}
              >
                {c.title}
              </a>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
