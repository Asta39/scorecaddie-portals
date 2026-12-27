import type { SupabaseClient } from '@supabase/supabase-js'
import Link from 'next/link'
import { AlertTriangle, BugOff } from 'lucide-react'
import { createClient } from '@/lib/supabase'
import ClearErrors from '@/components/errors/ClearErrors'
import {
  chunk, countPlayers, groupErrors, MAX_REPORTS, PERIODS, periodFrom, periodStart, platformName, plural,
  type AppErrorRow,
} from '@/lib/error-log'

export const dynamic = 'force-dynamic'

// The server runs in UTC; the people reading this are in Kenya.
const time = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Nairobi',
})
const when = (iso: string) => time.format(new Date(iso))

async function playerNames(supabase: SupabaseClient, ids: string[]): Promise<Map<string, string>> {
  const results = await Promise.all(
    chunk(ids, 100).map((part) => supabase.from('User').select('id, name').in('id', part)),
  )
  return new Map(results.flatMap((r) => (r.data ?? []).filter((u) => u.name).map((u) => [u.id, u.name] as const)))
}

export default async function ErrorsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const period = periodFrom((await searchParams).days)
  const since = periodStart(period, new Date())
  const supabase = await createClient()

  // Read as the signed-in super admin, so the table's own rules apply.
  let query = supabase
    .from('app_errors')
    .select('id, user_id, app_version, platform, place, message, stack, occurrences, occurred_at, created_at', { count: 'exact' })
    .order('created_at', { ascending: false })
    .limit(MAX_REPORTS)
  if (since) query = query.gte('created_at', since)
  const { data, count, error } = await query
  if (error) console.error('Error log could not be read:', error.message)

  const rows = (data ?? []) as AppErrorRow[]
  const groups = groupErrors(rows)
  const names = await playerNames(supabase, [...new Set(rows.map((r) => r.user_id))])
  const times = groups.reduce((sum, g) => sum + g.times, 0)

  return (
    <div className="portal-content">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-foreground">App Errors</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {error
              ? 'What went wrong on players’ phones'
              : `${plural(groups.length, 'problem')} · seen ${plural(times, 'time')} · ${plural(countPlayers(groups), 'player')} affected`}
          </p>
        </div>
        <nav aria-label="Period" className="flex rounded-lg border border-border p-0.5">
          {PERIODS.map((p) => (
            <Link
              key={p.key}
              href={`/errors?days=${p.key}`}
              aria-current={p.key === period.key ? 'page' : undefined}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${
                p.key === period.key ? 'bg-muted text-foreground' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {p.label}
            </Link>
          ))}
        </nav>
      </div>

      {error ? (
        <div className="card p-12 text-center" role="alert">
          <AlertTriangle size={24} className="mx-auto mb-3 text-destructive" />
          <p className="font-semibold text-foreground">The error log couldn’t be loaded</p>
          <p className="text-sm text-muted-foreground mt-1">This doesn’t mean there are no errors. Reload the page to try again.</p>
        </div>
      ) : groups.length === 0 ? (
        <div className="card p-12 text-center">
          <BugOff size={24} className="mx-auto mb-3 text-muted-foreground" />
          <p className="font-semibold text-foreground">
            {period.days === null ? 'No errors reported' : `No errors reported in the last ${period.label}`}
          </p>
          <p className="text-sm text-muted-foreground mt-1">Phones send what went wrong the next time they sync.</p>
        </div>
      ) : (
        <>
          {(count ?? 0) > rows.length && (
            <p className="text-sm text-muted-foreground mb-4">
              Showing the latest {rows.length.toLocaleString('en-KE')} of {plural(count ?? 0, 'report')}. Choose a shorter period to see all of it.
            </p>
          )}
          <div className="space-y-3">
            {groups.map((g) => (
              <article key={g.key} className="card p-5">
                <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
                  <div className="min-w-0 flex-1 basis-80">
                    <h2 className="text-sm font-semibold text-foreground">{g.place.charAt(0).toUpperCase() + g.place.slice(1)}</h2>
                    <p className="text-sm text-foreground mt-1 break-words">{g.message}</p>
                    <p className="text-xs text-muted-foreground mt-2">
                      Seen {plural(g.times, 'time')} · {plural(g.players.length, 'player')} · last {when(g.lastSeen)}
                    </p>
                  </div>
                  <ClearErrors ids={g.ids} place={g.place} />
                </div>
                <details className="mt-3">
                  <summary className="cursor-pointer text-xs font-semibold text-muted-foreground hover:text-foreground w-fit">Details</summary>
                  <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-3">
                    <div>
                      <dt className="text-xs text-muted-foreground">First seen</dt>
                      <dd className="text-foreground">{when(g.firstSeen)}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted-foreground">App version</dt>
                      <dd className="text-foreground">{g.versions.join(', ') || 'Unknown'}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted-foreground">Phone</dt>
                      <dd className="text-foreground">{g.platforms.map(platformName).join(', ') || 'Unknown'}</dd>
                    </div>
                    <div className="sm:col-span-3">
                      <dt className="text-xs text-muted-foreground">Players</dt>
                      <dd className="text-foreground">
                        <ul>
                          {g.players.slice(0, 20).map((p) => (
                            <li key={p.userId} className="break-words">
                              {names.get(p.userId) ?? `Unknown player (${p.userId})`}
                              <span className="text-muted-foreground"> · {plural(p.times, 'time')}, last {when(p.lastSeen)}</span>
                            </li>
                          ))}
                          {g.players.length > 20 && <li className="text-muted-foreground">and {g.players.length - 20} more</li>}
                        </ul>
                      </dd>
                    </div>
                  </dl>
                  {g.stack && (
                    <pre tabIndex={0} aria-label="Stack trace" className="mt-3 max-h-72 overflow-auto rounded-lg bg-muted p-3 text-xs text-foreground">{g.stack}</pre>
                  )}
                </details>
              </article>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
