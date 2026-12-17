'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

/**
 * A row that scrolls sideways on phones and is a plain grid from 640px.
 * While it scrolls it is a labelled region keyboard users can focus and
 * scroll with the arrow keys; when everything fits it is not a tab stop.
 * Starts focusable so it still works before (or without) JavaScript.
 */
export function ScrollStrip({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [scrolls, setScrolls] = useState(true)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const check = () => setScrolls(el.scrollWidth > el.clientWidth + 1)
    check()
    const ro = new ResizeObserver(check)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  return (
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
}
