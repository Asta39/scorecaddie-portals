'use client'

import { Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { EmptyState } from '@/components/empty-state'
import { TableSkeleton } from '@/components/ui/table-skeleton'
import { useReciprocal } from '@/components/reciprocal/data'
import { PartnersTab } from '@/components/reciprocal/partners-tab'
import { TermsTab } from '@/components/reciprocal/terms-tab'
import { RequestsTab } from '@/components/reciprocal/requests-tab'
import { CheckInTab } from '@/components/reciprocal/checkin-tab'
import { ReportsTab } from '@/components/reciprocal/reports-tab'

const TABS = [
  ['partners', 'Partners'],
  ['terms', 'Terms'],
  ['requests', 'Requests'],
  ['checkin', 'Check-in'],
  ['reports', 'Reports'],
] as const
type Tab = (typeof TABS)[number][0]

const isTab = (v: string | null): v is Tab => TABS.some(([t]) => t === v)

export default function ReciprocalPage() {
  // useSearchParams needs a Suspense boundary when the route is prerendered.
  return (
    <Suspense fallback={<div className="portal-content"><TableSkeleton /></div>}>
      <ReciprocalView />
    </Suspense>
  )
}

function ReciprocalView() {
  const { state, reload } = useReciprocal()
  // The tab lives in ?tab= so the bell's links, the back button and a
  // refresh all land on it. pushState below keeps these params in sync.
  const params = useSearchParams()
  const requested = params?.get('tab') ?? null
  const tab: Tab = isTab(requested) ? requested : 'partners'
  const termsFor = params?.get('agreement') ?? null

  const go = (t: Tab, agreement?: string) => {
    const url = new URL(window.location.href)
    url.searchParams.set('tab', t)
    if (agreement) url.searchParams.set('agreement', agreement)
    else url.searchParams.delete('agreement')
    window.history.pushState(null, '', url)
  }

  const pending = state.status === 'ready' ? state.data.pendingRequests : 0

  return (
    <div className="portal-content">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Reciprocal play</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Agreements with partner clubs, passes for your members, and visitors from theirs. Replaces the letter of introduction and the sign-in book.
        </p>
      </div>

      <div className="flex border-b mb-6 overflow-x-auto" role="tablist">
        {TABS.map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            onClick={() => go(key)}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 whitespace-nowrap transition-colors ${
              tab === key ? 'border-[var(--color-accent-500)] text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            {label}
            {key === 'requests' && pending > 0 && (
              <span className="min-w-5 h-5 px-1.5 rounded-full text-[11px] font-bold text-white flex items-center justify-center tnum" style={{ background: 'var(--color-accent-600)' }}>
                {pending}
              </span>
            )}
          </button>
        ))}
      </div>

      {state.status === 'loading' ? (
        <TableSkeleton />
      ) : state.status === 'missing' ? (
        <div className="card">
          <EmptyState title="Reciprocal play isn’t switched on yet">
            The reciprocal tables aren’t in this database yet. They arrive with the next ScoreCaddie update.
          </EmptyState>
        </div>
      ) : state.status === 'error' ? (
        <div className="card">
          <EmptyState title="Couldn’t load reciprocal play">{state.message}</EmptyState>
        </div>
      ) : tab === 'partners' ? (
        <PartnersTab data={state.data} reload={reload} onEditTerms={id => go('terms', id)} />
      ) : tab === 'terms' ? (
        <TermsTab data={state.data} reload={reload} selected={termsFor} onSelect={id => go('terms', id)} />
      ) : tab === 'requests' ? (
        <RequestsTab data={state.data} onChanged={reload} />
      ) : tab === 'checkin' ? (
        <CheckInTab data={state.data} />
      ) : (
        <ReportsTab data={state.data} />
      )}
    </div>
  )
}
