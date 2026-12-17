'use client'

import { useEffect, useMemo, useState } from 'react'
import { Check, Handshake, MapPin, Pause, Play, Plus, Search, X } from 'lucide-react'
import { createClient } from '@/lib/supabase-client'
import { toast } from '@/components/mascot-toast'
import { MascotState } from '@/components/mascot'
import { formatDay, formatKm, todayYmd, kmBetween, partnerOf, summariseTerms, type Agreement, type PartnerClub } from '@/lib/reciprocal'
import { partnerName, rpcErrorText, termsFor, type ReciprocalData } from './data'
import { AgreementBadge, Initials, Modal, SectionTitle } from './ui'

export function PartnersTab({ data, reload, onEditTerms }: { data: ReciprocalData; reload: () => Promise<void>; onEditTerms: (agreementId: string) => void }) {
  const supabase = createClient()
  const [busy, setBusy] = useState<string | null>(null)
  const [proposing, setProposing] = useState(false)

  const incoming = data.agreements.filter(a => a.status === 'proposed' && a.proposed_by_club !== data.clubId)
  const sent = data.agreements.filter(a => a.status === 'proposed' && a.proposed_by_club === data.clubId)
  const partners = data.agreements.filter(a => a.status === 'active' || a.status === 'paused')
  const ended = data.agreements.filter(a => a.status === 'ended')

  const run = async (key: string, fn: () => PromiseLike<{ error: { message: string } | null }>, done: string, detail?: string) => {
    setBusy(key)
    const { error } = await fn()
    setBusy(null)
    if (error) return toast.error('That didn’t work.', rpcErrorText(error))
    toast.success(done, detail)
    await reload()
  }

  const respond = (a: Agreement, accept: boolean) =>
    run(a.id, () => supabase.rpc('respond_reciprocal_agreement', { p_agreement: a.id, p_accept: accept }),
      accept ? `You and ${partnerName(data, a)} are now partners.` : `Declined ${partnerName(data, a)}’s proposal.`,
      accept ? 'Set the terms for their members on the Terms tab.' : undefined)

  const setStatus = (a: Agreement, status: 'active' | 'paused' | 'ended') => {
    const name = partnerName(data, a)
    if (status === 'ended' && !confirm(`End reciprocal play with ${name}? Passes already approved stay valid until their day; no new ones can be requested.`)) return
    run(a.id, () => supabase.rpc('set_reciprocal_agreement_status', { p_agreement: a.id, p_status: status }),
      status === 'paused' ? `Paused reciprocal play with ${name}.` : status === 'active' ? `Resumed reciprocal play with ${name}.` : a.status === 'proposed' ? `Withdrew your proposal to ${name}.` : `Ended reciprocal play with ${name}.`)
  }

  const location = (a: Agreement) => data.clubs.get(partnerOf(a, data.clubId))?.location

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground max-w-xl">
          Each agreement is between two clubs on ScoreCaddie. Both clubs have to accept it, and each club sets the terms for the other’s members visiting.
        </p>
        <button type="button" className="btn-primary" onClick={() => setProposing(true)}>
          <Plus size={16} /> Propose an agreement
        </button>
      </div>

      {incoming.length > 0 && (
        <section>
          <SectionTitle count={incoming.length}>Waiting for you</SectionTitle>
          <div className="grid gap-3 md:grid-cols-2">
            {incoming.map(a => {
              const theirs = termsFor(data, a.id, partnerOf(a, data.clubId))
              return (
                <div key={a.id} className="card p-5" style={{ borderColor: 'var(--color-accent-500)', borderWidth: 1.5 }}>
                  <div className="flex items-start gap-3">
                    <Initials name={partnerName(data, a)} />
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-foreground">{partnerName(data, a)}</p>
                      <p className="text-sm text-muted-foreground flex items-center gap-1">
                        <MapPin size={13} /> {location(a) ?? 'Location not set'} · {formatKm(a.distance_km)}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">Proposed {formatDay(todayYmd(new Date(a.created_at)))}</p>
                    </div>
                  </div>
                  {theirs && (
                    <p className="text-sm text-foreground mt-4">
                      <span className="text-muted-foreground">Your members there: </span>
                      {summariseTerms(theirs)}
                    </p>
                  )}
                  <div className="flex gap-2 mt-4">
                    <button type="button" className="btn-primary" disabled={busy === a.id} onClick={() => respond(a, true)}>
                      <Check size={15} /> Accept
                    </button>
                    <button type="button" className="btn-secondary" disabled={busy === a.id} onClick={() => respond(a, false)}>
                      <X size={15} /> Decline
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      )}

      <section>
        <SectionTitle count={partners.length}>Partner clubs</SectionTitle>
        <div className="card">
          {partners.length === 0 ? (
            <MascotState title="No partner clubs yet">Propose an agreement to a club your members visit, or accept one sent to you.</MascotState>
          ) : (
            <div className="table-responsive-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Club</th>
                    <th>Distance</th>
                    <th>Since</th>
                    <th>Their members here</th>
                    <th>Status</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {partners.map(a => {
                    const ours = termsFor(data, a.id, data.clubId)
                    return (
                      <tr key={a.id}>
                        <td>
                          <div className="flex items-center gap-3">
                            <Initials name={partnerName(data, a)} size={34} />
                            <div>
                              <p className="font-semibold">{partnerName(data, a)}</p>
                              <p className="text-xs text-muted-foreground">{location(a)}</p>
                            </div>
                          </div>
                        </td>
                        <td className="text-sm text-muted-foreground tnum whitespace-nowrap">{a.distance_km == null ? '—' : `${Math.round(a.distance_km)} km`}</td>
                        <td className="text-sm text-muted-foreground whitespace-nowrap">{a.starts_on ? formatDay(a.starts_on) : '—'}</td>
                        <td className="text-sm">
                          {ours ? summariseTerms(ours) : '—'}{' '}
                          <button type="button" className="text-sm font-medium underline underline-offset-2" style={{ color: 'var(--color-accent-700)' }} onClick={() => onEditTerms(a.id)}>
                            Edit
                          </button>
                        </td>
                        <td><AgreementBadge status={a.status} /></td>
                        <td>
                          <div className="flex justify-end gap-2">
                            {a.status === 'active' ? (
                              <button type="button" className="btn-secondary !px-3 !py-1.5" disabled={busy === a.id} onClick={() => setStatus(a, 'paused')}>
                                <Pause size={14} /> Pause
                              </button>
                            ) : (
                              <button type="button" className="btn-secondary !px-3 !py-1.5" disabled={busy === a.id} onClick={() => setStatus(a, 'active')}>
                                <Play size={14} /> Resume
                              </button>
                            )}
                            <button type="button" className="btn-secondary !px-3 !py-1.5 !text-red-700" disabled={busy === a.id} onClick={() => setStatus(a, 'ended')}>
                              End
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      {sent.length > 0 && (
        <section>
          <SectionTitle count={sent.length}>Sent, waiting for the other club</SectionTitle>
          <div className="card divide-y">
            {sent.map(a => (
              <div key={a.id} className="flex flex-wrap items-center gap-3 px-5 py-4">
                <Initials name={partnerName(data, a)} size={34} />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-foreground">{partnerName(data, a)}</p>
                  <p className="text-xs text-muted-foreground">Sent {formatDay(todayYmd(new Date(a.created_at)))} · {formatKm(a.distance_km)}</p>
                </div>
                <button type="button" className="btn-secondary !px-3 !py-1.5" onClick={() => onEditTerms(a.id)}>Set your terms</button>
                <button type="button" className="btn-secondary !px-3 !py-1.5" disabled={busy === a.id} onClick={() => setStatus(a, 'ended')}>Withdraw</button>
              </div>
            ))}
          </div>
        </section>
      )}

      <section>
        <SectionTitle count={data.offPlatform.length}>Partners not on ScoreCaddie</SectionTitle>
        <div className="card">
          {data.offPlatform.length === 0 ? (
            <p className="px-5 py-4 text-sm text-muted-foreground">None listed.</p>
          ) : (
            <div className="divide-y">
              {data.offPlatform.map(o => (
                <div key={o.id} className="flex items-start gap-3 px-5 py-4">
                  <Initials name={o.name} size={34} />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-foreground">{o.name}</p>
                    <p className="text-xs text-muted-foreground">{o.location}</p>
                    {o.notes && <p className="text-sm text-foreground mt-1">{o.notes}</p>}
                  </div>
                  <span className="badge bg-muted text-muted-foreground whitespace-nowrap">Letter of introduction</span>
                </div>
              ))}
            </div>
          )}
          <p className="px-5 py-3 text-xs text-muted-foreground border-t">
            Members see these clubs in the app with “bring a letter from your club”. Live membership checks and passes work only when both clubs are on ScoreCaddie.
          </p>
        </div>
      </section>

      {ended.length > 0 && (
        <details>
          <summary className="cursor-pointer text-sm font-medium text-muted-foreground">Ended agreements ({ended.length})</summary>
          <div className="card divide-y mt-3">
            {ended.map(a => (
              <div key={a.id} className="flex items-center gap-3 px-5 py-3">
                <p className="flex-1 text-sm text-foreground">{partnerName(data, a)}</p>
                <span className="text-xs text-muted-foreground">{a.ends_on ? `Ended ${formatDay(a.ends_on)}` : 'Ended'}</span>
              </div>
            ))}
          </div>
        </details>
      )}

      {proposing && <ProposeModal data={data} onClose={() => setProposing(false)} onDone={reload} />}
    </div>
  )
}

type Candidate = PartnerClub & { km: number | null }

function ProposeModal({ data, onClose, onDone }: { data: ReciprocalData; onClose: () => void; onDone: () => Promise<void> }) {
  const supabase = createClient()
  const [clubs, setClubs] = useState<Candidate[] | null>(null)
  const [query, setQuery] = useState('')
  const [chosen, setChosen] = useState<Candidate | null>(null)
  const [sending, setSending] = useState(false)

  useEffect(() => {
    const load = async () => {
      const supabase = createClient()
      const { data: rows } = await supabase.from('clubs').select('id, name, location, course_id').order('name')
      const all = (rows ?? []) as PartnerClub[]
      const courseIds = all.map(c => c.course_id).filter((x): x is string => !!x)
      const { data: courses } = courseIds.length
        ? await supabase.from('Course').select('id, latitude, longitude').in('id', courseIds)
        : { data: [] }
      const at = new Map(((courses ?? []) as { id: string; latitude: number | null; longitude: number | null }[]).map(c => [c.id, c]))
      const home = at.get(all.find(c => c.id === data.clubId)?.course_id ?? '')
      const taken = new Set(data.agreements.filter(a => a.status !== 'ended').map(a => partnerOf(a, data.clubId)))
      setClubs(
        all
          .filter(c => c.id !== data.clubId && !taken.has(c.id))
          .map(c => {
            const there = at.get(c.course_id ?? '')
            const km = home?.latitude != null && home.longitude != null && there?.latitude != null && there.longitude != null
              ? kmBetween(Number(home.latitude), Number(home.longitude), Number(there.latitude), Number(there.longitude))
              : null
            return { ...c, km }
          })
          .sort((a, b) => (a.km ?? 1e9) - (b.km ?? 1e9)),
      )
    }
    load()
  }, [data])

  const shown = useMemo(
    () => (clubs ?? []).filter(c => `${c.name} ${c.location ?? ''}`.toLowerCase().includes(query.toLowerCase())),
    [clubs, query],
  )

  const send = async () => {
    if (!chosen) return
    setSending(true)
    const { error } = await supabase.rpc('propose_reciprocal_agreement', { p_partner: chosen.id })
    setSending(false)
    if (error) return toast.error('Couldn’t send the proposal.', rpcErrorText(error))
    toast.success(`Proposal sent to ${chosen.name}.`, 'Their club office sees it on their Reciprocal page. Set your terms for their members meanwhile.')
    onClose()
    await onDone()
  }

  return (
    <Modal title={chosen ? `Propose to ${chosen.name}` : 'Propose an agreement'} onClose={onClose} wide>
      {chosen ? (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <Initials name={chosen.name} size={48} />
            <div>
              <p className="font-semibold text-foreground">{chosen.name}</p>
              <p className="text-sm text-muted-foreground">{chosen.location} · {formatKm(chosen.km)}</p>
            </div>
          </div>
          <p className="text-sm text-foreground">
            Their club office will see your proposal and can accept or decline it. Until they accept, nothing changes for either club’s members.
            Both clubs then set the terms for the other’s members.
          </p>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className="btn-secondary" onClick={() => setChosen(null)}>Back</button>
            <button type="button" className="btn-primary" disabled={sending} onClick={send}>
              <Handshake size={16} /> {sending ? 'Sending…' : 'Send proposal'}
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center gap-2 border rounded-[10px] px-3 py-2">
            <Search size={16} className="text-muted-foreground" />
            <input autoFocus className="w-full bg-transparent outline-none text-sm" placeholder="Search clubs on ScoreCaddie" value={query} onChange={e => setQuery(e.target.value)} />
          </div>
          {clubs === null ? (
            <p className="text-sm text-muted-foreground py-6 text-center">Loading clubs…</p>
          ) : shown.length === 0 ? (
            <p className="text-sm text-muted-foreground py-6 text-center">No other clubs match. Clubs you already have an agreement with aren’t listed.</p>
          ) : (
            <ul className="divide-y border rounded-xl">
              {shown.map(c => (
                <li key={c.id}>
                  <button type="button" className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-muted" onClick={() => setChosen(c)}>
                    <Initials name={c.name} size={34} />
                    <span className="flex-1 min-w-0">
                      <span className="block font-medium text-foreground">{c.name}</span>
                      <span className="block text-xs text-muted-foreground">{c.location}</span>
                    </span>
                    <span className="text-sm text-muted-foreground tnum whitespace-nowrap">{c.km == null ? '—' : `${c.km < 10 ? c.km.toFixed(1) : Math.round(c.km)} km`}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </Modal>
  )
}
