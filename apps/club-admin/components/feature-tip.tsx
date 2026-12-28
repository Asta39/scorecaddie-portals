'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { Lightbulb } from 'lucide-react'

/**
 * A one-time note the first time an admin opens a new feature. Dismissing it hides it for good on this browser.
 */
export function FeatureTip({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  const key = `tip-dismissed:${id}`
  const [show, setShow] = useState(false)

  // Read after mount: the server render has no localStorage.
  useEffect(() => {
    queueMicrotask(() => {
      try {
        setShow(localStorage.getItem(key) !== '1')
      } catch {
        setShow(true)
      }
    })
  }, [key])

  if (!show) return null

  const dismiss = () => {
    setShow(false)
    try {
      localStorage.setItem(key, '1')
    } catch {
      // Private window: it will show again next visit, which is fine.
    }
  }

  return (
    <div className="mb-6">
      <div className="card p-4 text-sm">
        <p className="flex items-center gap-2 font-semibold text-foreground">
          <Lightbulb aria-hidden className="size-4 text-amber-500" />
          {title}
        </p>
        <div className="mt-1 text-muted-foreground">{children}</div>
        <button type="button" onClick={dismiss} className="btn-primary mt-3 text-xs">Got it</button>
      </div>
    </div>
  )
}
