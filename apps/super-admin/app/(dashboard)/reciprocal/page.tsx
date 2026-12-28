import { format } from 'date-fns'
import { supabaseAdmin } from '@/lib/supabase-admin'

export const dynamic = 'force-dynamic'

type Agreement = {
  id: string
  club_a: string
  club_b: string
  status: 'proposed' | 'active' | 'paused' | 'ended'
  proposed_by_club: string | null
  starts_on: string | null
  ends_on: string | null
  distance_km: number | null
  created_at: string
}
type Terms = { agreement_id: string; host_club_id: string; fee_kes_18: number; visits_per_period: number | null; period: string; home_approval: string }
type Club = { id: string; name: string; location: string | null }

const STATUS: Record<Agreement['status'], [string, string]> = {
  active: ['badge-active', 'Active'],
  proposed: ['badge-warning', 'Proposed'],
  paused: ['badge-info', 'Paused'],
  ended: ['badge-suspended', 'Ended'],
}
const ORDER: Agreement['status'][] = ['active', 'proposed', 'paused', 'ended']

/** yyyy-MM-dd for n days before now. */
const daysAgo = (n: number) => format(new Date(Date.now() - n * 86_400_000), 'yyyy-MM-dd')
const kes = (n: number) => `KSh ${new Intl.NumberFormat('en-KE').format(n)}`
const day = (ymd: string | null) => (ymd ? format(new Date(`${ymd}T00:00:00`), 'd MMM yyyy') : '—')

/**
 * Every reciprocal agreement on the platform, read-only. Reads with the
 * service role: the reciprocal tables' row-level security lets club admins
 * see only their own club's agreements, and has no super-admin policy. The
 * proxy has already checked this is a super admin.
 */
export default async function ReciprocalPage() {
  const thirtyDaysAgo = daysAgo(30)
  const [agreementsRes, termsRes, clubsRes, visitsRes, offRes] = await Promise.all([
    supabaseAdmin.from('reciprocal_agreements').select('*').order('created_at', { ascending: false }),
    supabaseAdmin.from('reciprocal_terms').select('agreement_id, host_club_id, fee_kes_18, visits_per_period, period, home_approval'),
    supabaseAdmin.from('clubs').select('id, name, location').order('name'),
    supabaseAdmin.from('reciprocal_visits').select('home_club_id, host_club_id').gte('played_on', thirtyDaysAgo),
    supabaseAdmin.from('reciprocal_offplatform_partners').select('club_id, name, location'),
  ])

  if (agreementsRes.error) {
    return (
      <div className="portal-content">
        <h1 className="text-2xl font-bold text-foreground mb-2">Reciprocal play</h1>
        <div className="card p-8 text-center">
          <p className="font-semibold text-foreground">Couldn’t load the agreements</p>
          <p className="text-sm text-muted-foreground mt-1">{agreementsRes.error.message}</p>
        </div>
      </div>
    )
  }

  const agreements = ((agreementsRes.data ?? []) as Agreement[]).sort(
    (a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status) || b.created_at.localeCompare(a.created_at),
  )
  const terms = (termsRes.data ?? []) as Terms[]
  const clubs = (clubsRes.data ?? []) as Club[]
  const clubName = new Map(clubs.map(c => [c.id, c.name]))
  const visits = (visitsRes.data ?? []) as { home_club_id: string; host_club_id: string }[]
  const off = (offRes.data ?? []) as { club_id: string; name: string; location: string | null }[]

  const count = (s: Agreement['status']) => agreements.filter(a => a.status === s).length
  const visitsBetween = (a: string, b: string) =>
    visits.filter(v => (v.home_club_id === a && v.host_club_id === b) || (v.home_club_id === b && v.host_club_id === a)).length
  const hostTerms = (agreementId: string, host: string) => terms.find(t => t.agreement_id === agreementId && t.host_club_id === host)

  const partnered = new Set(agreements.filter(a => a.status === 'active').flatMap(a => [a.club_a, a.club_b]))
  const loners = clubs.filter(c => !partnered.has(c.id))

  // Off-platform partners several clubs list: clubs to bring onto ScoreCaddie next.
  const wanted = new Map<string, { name: string; location: string | null; by: Set<string> }>()
  for (const o of off) {
    const key = o.name.trim().toLowerCase()
    const cur = wanted.get(key) ?? { name: o.name.trim(), location: o.location, by: new Set<string>() }
    cur.by.add(o.club_id)
    wanted.set(key, cur)
  }
  const approachNext = [...wanted.values()].sort((a, b) => b.by.size - a.by.size || a.name.localeCompare(b.name))

  return (
    <div className="portal-content space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Reciprocal play</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          {agreements.length} agreement{agreements.length === 1 ? '' : 's'} · {count('active')} active · {count('proposed')} proposed · {count('paused')} paused ·{' '}
          {visits.length} visit{visits.length === 1 ? '' : 's'} in the last 30 days. Read-only: clubs manage their own agreements.
        </p>
      </div>

      <section>
        <h2 className="text-[15px] font-semibold text-foreground mb-3">Agreements</h2>
        <div className="card">
          {agreements.length === 0 ? (
            <p className="p-8 text-center text-sm text-muted-foreground">No club has proposed an agreement yet.</p>
          ) : (
            <div className="table-responsive-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Clubs</th>
                    <th>Status</th>
                    <th>Distance</th>
                    <th>Proposed by</th>
                    <th>Since</th>
                    <th>18-hole fee each way</th>
                    <th className="text-right">Visits, 30 days</th>
                  </tr>
                </thead>
                <tbody>
                  {agreements.map(a => {
                    const [cls, label] = STATUS[a.status]
                    const atA = hostTerms(a.id, a.club_a)
                    const atB = hostTerms(a.id, a.club_b)
                    const nameA = clubName.get(a.club_a) ?? 'Unknown club'
                    const nameB = clubName.get(a.club_b) ?? 'Unknown club'
                    return (
                      <tr key={a.id}>
                        <td className="font-medium">{nameA} <span className="text-muted-foreground">↔</span> {nameB}</td>
                        <td><span className={`badge ${cls}`}>{label}</span></td>
                        <td className="tnum text-sm">{a.distance_km == null ? '—' : `${Math.round(Number(a.distance_km))} km`}</td>
                        <td className="text-sm">{a.proposed_by_club ? clubName.get(a.proposed_by_club) ?? '—' : '—'}</td>
                        <td className="text-sm whitespace-nowrap">{a.status === 'ended' ? `Ended ${day(a.ends_on)}` : day(a.starts_on)}</td>
                        <td className="text-sm">
                          <div>At {nameA}: {atA ? kes(atA.fee_kes_18) : '—'}</div>
                          <div>At {nameB}: {atB ? kes(atB.fee_kes_18) : '—'}</div>
                        </td>
                        <td className="text-right tnum">{visitsBetween(a.club_a, a.club_b)}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2 items-start">
        <section>
          <h2 className="text-[15px] font-semibold text-foreground mb-1">Partners that clubs list, not on ScoreCaddie</h2>
          <p className="text-sm text-muted-foreground mb-3">The more clubs list one, the better it is to approach next.</p>
          <div className="card">
            {approachNext.length === 0 ? (
              <p className="p-5 text-sm text-muted-foreground">None listed yet.</p>
            ) : (
              <table className="data-table">
                <thead><tr><th>Club</th><th>Listed by</th></tr></thead>
                <tbody>
                  {approachNext.map(w => (
                    <tr key={w.name}>
                      <td>
                        <p className="font-medium">{w.name}</p>
                        {w.location && <p className="text-xs text-muted-foreground">{w.location}</p>}
                      </td>
                      <td className="text-sm">{[...w.by].map(id => clubName.get(id) ?? 'Unknown club').join(', ')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>

        <section>
          <h2 className="text-[15px] font-semibold text-foreground mb-1">Clubs with no active partner</h2>
          <p className="text-sm text-muted-foreground mb-3">On ScoreCaddie, but not yet in an active agreement.</p>
          <div className="card">
            {loners.length === 0 ? (
              <p className="p-5 text-sm text-muted-foreground">Every club has at least one partner.</p>
            ) : (
              <table className="data-table">
                <tbody>
                  {loners.map(c => (
                    <tr key={c.id}>
                      <td className="font-medium">{c.name}</td>
                      <td className="text-sm text-muted-foreground">{c.location ?? ''}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
