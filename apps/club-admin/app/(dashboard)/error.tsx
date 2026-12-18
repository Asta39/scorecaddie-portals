'use client'

import { EmptyState } from '@/components/empty-state'

export default function DashboardError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="card">
      <EmptyState
        title="This page didn't load."
        action={<button type="button" className="btn-secondary" onClick={reset}>Try again</button>}
      >
        Check your connection, then try again. If it keeps happening, contact support from Help &amp; Support.
      </EmptyState>
    </div>
  )
}
