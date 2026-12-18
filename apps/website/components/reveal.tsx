'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import clsx from 'clsx'
import { REVEAL_START, onReport } from '@/lib/reveal'

/**
 * Fades and lifts its children in the first time they scroll into view.
 * Visible until the observer reports the element below the fold, so nothing
 * stays hidden if JavaScript or the observer never runs. Already on screen
 * (or scrolled past) at load: left alone rather than flicker.
 */
export function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [state, setState] = useState(REVEAL_START)

  useEffect(() => {
    const el = ref.current
    if (!el || !('IntersectionObserver' in window)) return
    let current = REVEAL_START
    const io = new IntersectionObserver(
      ([e]) => {
        current = onReport(current, {
          intersecting: e.isIntersecting,
          below: e.boundingClientRect.top >= window.innerHeight,
        })
        setState(current)
        if (current.done) io.disconnect()
      },
      { rootMargin: '0px 0px -10% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div ref={ref} className={clsx(state.armed && 'reveal-armed', state.shown && 'reveal-in', className)}>
      {children}
    </div>
  )
}
