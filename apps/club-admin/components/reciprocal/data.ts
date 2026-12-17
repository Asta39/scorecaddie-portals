'use client'

import { useCallback, useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase-client'
import { getCurrentAdminRow } from '@/lib/current-admin'
import type { Agreement, OffPlatformPartner, PartnerClub, Terms } from '@/lib/reciprocal'

export type ReciprocalData = {
  clubId: string
  clubName: string
  agreements: Agreement[]
  terms: Terms[]
  clubs: Map<string, PartnerClub>
  offPlatform: OffPlatformPartner[]
  pendingRequests: number
}

export type ReciprocalState =
  | { status: 'loading' }
  | { status: 'missing' } // the reciprocal tables aren't in this database yet
  | { status: 'error'; message: string }
  | { status: 'ready'; data: ReciprocalData }

/** PostgREST's answers for a table that doesn't exist. */
export const isMissingTable = (e: { code?: string; message?: string } | null) =>
  !!e && (e.code === '42P01' || e.code === 'PGRST205' || /does not exist|could not find the table/i.test(e.message ?? ''))

/** The supabase error for a failed rpc, as one readable line. */
export function rpcErrorText(e: { message?: string } | null): string {
  const code = e?.message ?? ''
  const known: Record<string, string> = {
    agreement_exists: 'You already have an agreement with that club.',
    not_requested: 'Someone has already decided this request.',
    not_home_club: 'Only the member’s home club can do that.',
    only_paused_can_resume: 'Only a paused agreement can be resumed.',
    only_active_can_pause: 'Only an active agreement can be paused.',
    already_ended: 'This agreement has already ended.',
    proposer_cannot_respond: 'The other club has to accept a proposal you sent.',
    not_proposed: 'This proposal has already been answered.',
  }
  return known[code] ?? (code || 'Something went wrong.')
}

/**
 * Everything the Reciprocal tabs share: the admin's club, its agreements
 * and both directions' terms, the partner clubs' names and the off-platform
 * list. Each tab loads its own passes and visits.
 */
export function useReciprocal() {
  const [state, setState] = useState<ReciprocalState>({ status: 'loading' })

  const load = useCallback(async () => {
    const supabase = createClient()
    const { data: admin } = await getCurrentAdminRow()
    if (!admin?.club_id) {
      setState({ status: 'error', message: 'Your account isn’t linked to a club.' })
      return
    }
    const clubId = admin.club_id

    // No .or() here: two plain filters work everywhere, demo client included.
    const [asA, asB, off, pending] = await Promise.all([
      supabase.from('reciprocal_agreements').select('*').eq('club_a', clubId),
      supabase.from('reciprocal_agreements').select('*').eq('club_b', clubId),
      supabase.from('reciprocal_offplatform_partners').select('*').eq('club_id', clubId).order('name'),
      supabase.from('reciprocal_passes').select('id', { count: 'exact', head: true }).eq('home_club_id', clubId).eq('status', 'requested'),
    ])
    const firstError = asA.error ?? asB.error ?? off.error
    if (isMissingTable(firstError)) return setState({ status: 'missing' })
    if (firstError) return setState({ status: 'error', message: firstError.message })

    const agreements = [...(asA.data ?? []), ...(asB.data ?? [])] as Agreement[]
    agreements.sort((a, b) => (b.updated_at ?? b.created_at).localeCompare(a.updated_at ?? a.created_at))

    const ids = agreements.map(a => a.id)
    const partnerIds = [...new Set(agreements.map(a => (a.club_a === clubId ? a.club_b : a.club_a)))]
    const [termsRes, clubsRes] = await Promise.all([
      ids.length ? supabase.from('reciprocal_terms').select('*').in('agreement_id', ids) : Promise.resolve({ data: [], error: null }),
      partnerIds.length ? supabase.from('clubs').select('id, name, location, course_id').in('id', partnerIds) : Promise.resolve({ data: [], error: null }),
    ])
    if (termsRes.error) return setState({ status: 'error', message: termsRes.error.message })

    setState({
      status: 'ready',
      data: {
        clubId,
        clubName: admin.clubs?.name ?? 'Your club',
        agreements,
        terms: (termsRes.data ?? []) as Terms[],
        clubs: new Map(((clubsRes.data ?? []) as PartnerClub[]).map(c => [c.id, c])),
        offPlatform: (off.data ?? []) as OffPlatformPartner[],
        pendingRequests: pending.count ?? 0,
      },
    })
  }, [])

  useEffect(() => {
    // Defer to a microtask: the first render shows the loading state.
    queueMicrotask(load)
  }, [load])

  return { state, reload: load }
}

/** The name of the club on the other side of an agreement. */
export function partnerName(data: ReciprocalData, a: Agreement): string {
  const id = a.club_a === data.clubId ? a.club_b : a.club_a
  return data.clubs.get(id)?.name ?? 'Unknown club'
}

/** Terms for one direction of an agreement: hostId is the club being visited. */
export function termsFor(data: ReciprocalData, agreementId: string, hostId: string): Terms | undefined {
  return data.terms.find(t => t.agreement_id === agreementId && t.host_club_id === hostId)
}
