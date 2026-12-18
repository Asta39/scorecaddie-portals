'use client'

import { useCallback, useEffect, useState } from 'react'
import { Check, X, CheckCircle2 } from 'lucide-react'
import { createClient } from '@/lib/supabase-client'
import { toast } from '@/components/toast'
import { EmptyState } from '@/components/empty-state'
import { TableSkeleton } from '@/components/ui/table-skeleton'
import { MEMBERSHIP_TYPE_LABEL, formatDay, formatKes, inGoodStanding, todayYmd, type Pass } from '@/lib/reciprocal'
import { rpcErrorText, type ReciprocalData } from './data'
import { Initials, PassBadge, SectionTitle } from './ui'

type Member = { name: string; membership_type: string | null; renewal_date: string | null; status: string | null }

export function RequestsTab({ data, onChanged }: { data: ReciprocalData; onChanged: () => Promise<void> }) {
  const [passes, setPasses] = useState<Pass[] | null>(null)
  const [members, setMembers] = useState<Map<string, Member>>(new Map())
  const [hosts, setHosts] = useState<Map<string, string>>(new Map())
  const [busy, setBusy] = useState<string | null>(null)

  const load = useCallback(async () => {
    const supabase = createClient()
    const since = todayYmd(new Date(Date.now() - 14 * 86_400_000))
    const { data: rows, error } = await supabase
      .from('reciprocal_passes')
      .select('*')
      .eq('home_club_id', data.clubId)
      .gte('play_date', since)
      .order('play_date')
    if (error) {
      toast.error('Couldn’t load pass requests.', error.message)
      setPasses([])
      return
    }
    const list = (rows ?? []) as Pass[]
    const playerIds = [...new Set(list.map(p => p.player_id))]
    const hostIds = [...new Set(list.map(p => p.host_club_id))]
    const [users, memberships, clubs] = await Promise.all([
      playerIds.length ? supabase.from('User').select('id, name').in('id', playerIds) : Promise.resolve({ data: [] }),
      playerIds.length
        ? supabase.from('player_club_memberships').select('player_id, status, membership_type, renewal_date').eq('club_id', data.clubId).in('player_id', playerIds)
        : Promise.resolve({ data: [] }),
      hostIds.length ? supabase.from('clubs').select('id, name').in('id', hostIds) : Promise.resolve({ data: [] }),
    ])
    const byPlayer = new Map<string, Member>()
    for (const u of (users.data ?? []) as { id: string; name: string }[]) byPlayer.set(u.id, { name: u.name, membership_type: null, renewal_date: null, status: null })
    for (const m of (memberships.data ?? []) as { player_id: string; status: string; membership_type: string | null; renewal_date: string | null }[]) {
      const cur = byPlayer.get(m.player_id) ?? { name: 'Unknown member', membership_type: null, renewal_date: null, status: null }
      byPlayer.set(m.player_id, { ...cur, membership_type: m.membership_type, renewal_date: m.renewal_date, status: m.status })
    }
    setMembers(byPlayer)
    setHosts(new Map(((clubs.data ?? []) as { id: string; name: string }[]).map(c => [c.id, c.name])))
    setPasses(list)
  }, [data.clubId])

  useEffect(() => {
    queueMicrotask(load)
  }, [load])

  const decide = async (p: Pass, approve: boolean) => {
    setBusy(p.id)
    const { error } = await createClient().rpc('decide_reciprocal_pass', { p_pass: p.id, p_approve: approve })
    setBusy(null)
    const who = members.get(p.player_id)?.name ?? 'The member'
    if (error) return toast.error('That didn’t work.', rpcErrorText(error))
    toast.success(approve ? `Approved ${who}’s pass.` : `Declined ${who}’s pass.`, 'They get a notification in the app.')
    await load()
    await onChanged()
  }

  if (passes === null) return <TableSkeleton />

  const pending = passes.filter(p => p.status === 'requested')
  const today = todayYmd()
  const recent = passes.filter(p => p.status !== 'requested').sort((a, b) => b.play_date.localeCompare(a.play_date))

  return (
    <div className="space-y-8">
      <section>
        <SectionTitle count={pending.length}>Waiting for your approval</SectionTitle>
        <div className="card">
          {pending.length === 0 ? (
            <EmptyState icon={CheckCircle2} title="Nothing to approve">
              When a member asks for a pass at a club where you approve each one, it appears here and in the bell.
            </EmptyState>
          ) : (
            <div className="divide-y">
              {pending.map(p => {
                const m = members.get(p.player_id)
                const standing = m?.status ? inGoodStanding({ status: m.status, renewal_date: m.renewal_date }, today) : false
                return (
                  <div key={p.id} className="flex flex-wrap items-center gap-4 px-5 py-4">
                    <Initials name={m?.name ?? '?'} />
                    <div className="flex-1 min-w-[220px]">
                      <p className="font-semibold text-foreground">{m?.name ?? 'Unknown member'}</p>
                      <p className="text-sm text-foreground">
                        {hosts.get(p.host_club_id) ?? 'Partner club'} · {formatDay(p.play_date)} · {p.holes} holes · {formatKes(p.fee_kes)}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {m?.membership_type ? `${MEMBERSHIP_TYPE_LABEL[m.membership_type] ?? m.membership_type} member · ` : ''}
                        {m?.renewal_date ? `Paid until ${formatDay(m.renewal_date)}` : 'No paid-until date'}
                        {' · '}Asked {new Date(p.created_at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                    <span className={standing ? 'badge badge-active' : 'badge badge-suspended'}>{standing ? 'Good standing' : 'Not in good standing'}</span>
                    <div className="flex gap-2">
                      <button type="button" className="btn-primary" disabled={busy === p.id} onClick={() => decide(p, true)}>
                        <Check size={15} /> Approve
                      </button>
                      <button type="button" className="btn-secondary" disabled={busy === p.id} onClick={() => decide(p, false)}>
                        <X size={15} /> Decline
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </section>

      <section>
        <SectionTitle count={recent.length}>Your members’ passes, last two weeks and coming up</SectionTitle>
        <div className="card">
          {recent.length === 0 ? (
            <p className="px-5 py-4 text-sm text-muted-foreground">No passes yet.</p>
          ) : (
            <div className="table-responsive-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Member</th>
                    <th>Club</th>
                    <th>Day</th>
                    <th>Fee</th>
                    <th>Decided by</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map(p => (
                    <tr key={p.id}>
                      <td className="font-medium">{members.get(p.player_id)?.name ?? 'Unknown member'}</td>
                      <td className="text-sm">{hosts.get(p.host_club_id) ?? '—'}</td>
                      <td className="text-sm whitespace-nowrap">{formatDay(p.play_date)}</td>
                      <td className="text-sm tnum whitespace-nowrap">{formatKes(p.fee_kes)}</td>
                      <td className="text-sm text-muted-foreground">{p.decided_by ? 'Club office' : 'Automatic'}</td>
                      <td><PassBadge status={p.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
