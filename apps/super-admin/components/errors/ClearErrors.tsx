'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { plural } from '@/lib/error-log'

/** Deletes the reports of one problem, after asking. */
export default function ClearErrors({ ids, place }: { ids: string[]; place: string }) {
  const [asking, setAsking] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [refreshing, startRefresh] = useTransition()
  const busy = deleting || refreshing
  const [failed, setFailed] = useState(false)
  const router = useRouter()

  const clear = async () => {
    setDeleting(true)
    setFailed(false)
    try {
      const res = await fetch('/api/admin/clear-errors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids }),
      })
      if (!res.ok) throw new Error(`Clearing failed with ${res.status}`)
      // Together, so the card says "Deleting…" until the new list is in.
      startRefresh(() => {
        setAsking(false)
        router.refresh()
      })
    } catch {
      setFailed(true)
    } finally {
      setDeleting(false)
    }
  }

  if (!asking) {
    return (
      <button onClick={() => setAsking(true)} aria-label={`Clear: ${place}`} className="btn-secondary text-xs py-1.5 shrink-0">
        Clear
      </button>
    )
  }

  return (
    <div className="shrink-0">
      <p className="text-xs text-foreground mb-2">Delete {plural(ids.length, 'report')}? This can’t be undone.</p>
      <div className="flex gap-2">
        <button onClick={() => { setAsking(false); setFailed(false) }} disabled={busy} className="btn-secondary text-xs py-1.5">Cancel</button>
        <button onClick={clear} disabled={busy} className="btn-primary text-xs py-1.5">{busy ? 'Deleting…' : 'Delete'}</button>
      </div>
      {failed && <p role="alert" className="text-xs text-destructive mt-2">Couldn’t delete all of them. Try again.</p>}
    </div>
  )
}
