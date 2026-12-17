'use client'

import { useState } from 'react'
import { Save } from 'lucide-react'
import { createClient } from '@/lib/supabase-client'
import { toast } from '@/components/mascot-toast'
import { MascotState } from '@/components/mascot'
import {
  CERTIFICATE_LABEL, MEMBERSHIP_TYPES, MEMBERSHIP_TYPE_LABEL, WEEKDAYS, describeWeekdays, formatKes, partnerOf,
  type Agreement, type CertificateRule, type HostTermsInput, type Terms,
} from '@/lib/reciprocal'
import { cn } from '@/lib/utils'
import { partnerName, rpcErrorText, termsFor, type ReciprocalData } from './data'
import { AgreementBadge, Fact, Initials } from './ui'

export function TermsTab({ data, reload, selected, onSelect }: {
  data: ReciprocalData
  reload: () => Promise<void>
  selected: string | null
  onSelect: (agreementId: string) => void
}) {
  const open = data.agreements.filter(a => a.status !== 'ended')
  if (open.length === 0) {
    return (
      <div className="card">
        <MascotState title="No agreements yet">Terms appear here once you propose an agreement or accept one on the Partners tab.</MascotState>
      </div>
    )
  }
  const current = open.find(a => a.id === selected) ?? open[0]
  const host = termsFor(data, current.id, data.clubId)
  const away = termsFor(data, current.id, partnerOf(current, data.clubId))
  const name = partnerName(data, current)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Partner club">
        {open.map(a => (
          <button
            key={a.id}
            type="button"
            role="tab"
            aria-selected={a.id === current.id}
            onClick={() => onSelect(a.id)}
            className={cn(
              'flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors',
              a.id === current.id ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
            )}
            style={a.id === current.id ? { borderColor: 'var(--color-accent-500)', borderWidth: 1.5 } : undefined}
          >
            {partnerName(data, a)}
            {a.status !== 'active' && <AgreementBadge status={a.status} />}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr] items-start">
        {host ? (
          <HostTermsForm key={host.id + (host.updated_at ?? '')} agreement={current} terms={host} partner={name} clubName={data.clubName} onSaved={reload} />
        ) : (
          <div className="card p-5 text-sm text-muted-foreground">No terms row for your side of this agreement yet.</div>
        )}
        <AwayTerms agreement={current} terms={away} partner={name} onSaved={reload} />
      </div>
    </div>
  )
}

function HostTermsForm({ agreement, terms, partner, clubName, onSaved }: {
  agreement: Agreement
  terms: Terms
  partner: string
  clubName: string
  onSaved: () => Promise<void>
}) {
  const [f, setF] = useState<HostTermsInput>({
    fee_kes_18: terms.fee_kes_18,
    fee_kes_9: terms.fee_kes_9,
    visits_per_period: terms.visits_per_period,
    period: terms.period,
    eligible_types: terms.eligible_types,
    blocked_weekdays: terms.blocked_weekdays,
    certificate_required: terms.certificate_required,
    guests_allowed: terms.guests_allowed,
    advance_days: terms.advance_days,
  })
  const [saving, setSaving] = useState(false)
  const set = <K extends keyof HostTermsInput>(k: K, v: HostTermsInput[K]) => setF(prev => ({ ...prev, [k]: v }))
  const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter(x => x !== v) : [...list, v])

  const problems: string[] = []
  if (!(f.fee_kes_18 >= 0)) problems.push('Enter an 18-hole fee.')
  if (f.fee_kes_9 != null && !(f.fee_kes_9 >= 0)) problems.push('Enter a 9-hole fee, or turn 9 holes off.')
  if (f.visits_per_period != null && !(f.visits_per_period >= 1)) problems.push('The visit cap must be at least 1.')
  if (f.eligible_types.length === 0) problems.push('Pick at least one membership type.')
  if (!(f.advance_days >= 0 && f.advance_days <= 90)) problems.push('Booking ahead must be 0 to 90 days.')

  const save = async () => {
    if (problems.length) return toast.error('Check the terms.', problems[0])
    setSaving(true)
    const { error } = await createClient().rpc('upsert_reciprocal_terms', { p_agreement: agreement.id, p_terms: f })
    setSaving(false)
    if (error) return toast.error('Couldn’t save the terms.', rpcErrorText(error))
    toast.success(`Saved the terms for ${partner} members.`, 'Their members see them in the app straight away.')
    await onSaved()
  }

  const num = (v: string) => (v === '' ? NaN : Math.round(Number(v)))

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h3 className="font-semibold text-foreground">{partner} members at {clubName}</h3>
          <p className="text-xs text-muted-foreground mt-0.5">You host them. These are your terms.</p>
        </div>
      </div>
      <div className="card-body space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="block text-sm font-medium mb-1">18-hole fee (KSh)</span>
            <input className="input tnum" type="number" min={0} step={50} value={Number.isNaN(f.fee_kes_18) ? '' : f.fee_kes_18} onChange={e => set('fee_kes_18', num(e.target.value))} />
          </label>
          <div>
            <span className="flex items-center justify-between text-sm font-medium mb-1">
              9-hole fee (KSh)
              <label className="flex items-center gap-1.5 text-xs font-normal text-muted-foreground">
                <input type="checkbox" checked={f.fee_kes_9 != null} onChange={e => set('fee_kes_9', e.target.checked ? Math.round(f.fee_kes_18 * 0.6) || 0 : null)} />
                Offer 9 holes
              </label>
            </span>
            <input className="input tnum" type="number" min={0} step={50} disabled={f.fee_kes_9 == null} placeholder="Not offered" value={f.fee_kes_9 == null || Number.isNaN(f.fee_kes_9) ? '' : f.fee_kes_9} onChange={e => set('fee_kes_9', num(e.target.value))} />
          </div>
          <div>
            <span className="flex items-center justify-between text-sm font-medium mb-1">
              Visits each member may make
              <label className="flex items-center gap-1.5 text-xs font-normal text-muted-foreground">
                <input type="checkbox" checked={f.visits_per_period == null} onChange={e => set('visits_per_period', e.target.checked ? null : 2)} />
                No limit
              </label>
            </span>
            <div className="flex gap-2">
              <input className="input tnum" type="number" min={1} disabled={f.visits_per_period == null} placeholder="Unlimited" value={f.visits_per_period == null || Number.isNaN(f.visits_per_period) ? '' : f.visits_per_period} onChange={e => set('visits_per_period', num(e.target.value))} />
              <select className="input !w-36" value={f.period} disabled={f.visits_per_period == null} onChange={e => set('period', e.target.value as 'month' | 'year')}>
                <option value="month">a month</option>
                <option value="year">a year</option>
              </select>
            </div>
          </div>
          <label className="block">
            <span className="block text-sm font-medium mb-1">Book up to (days ahead)</span>
            <input className="input tnum" type="number" min={0} max={90} value={Number.isNaN(f.advance_days) ? '' : f.advance_days} onChange={e => set('advance_days', num(e.target.value))} />
          </label>
        </div>

        <fieldset>
          <legend className="text-sm font-medium mb-2">Membership types welcome</legend>
          <div className="flex flex-wrap gap-2">
            {MEMBERSHIP_TYPES.map(t => (
              <Chip key={t} on={f.eligible_types.includes(t)} onClick={() => set('eligible_types', toggle(f.eligible_types, t))}>
                {MEMBERSHIP_TYPE_LABEL[t]}
              </Chip>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="text-sm font-medium mb-2">Days they can’t play</legend>
          <div className="flex flex-wrap gap-2">
            {WEEKDAYS.map(([d, label]) => (
              <Chip key={d} on={f.blocked_weekdays.includes(d)} onClick={() => set('blocked_weekdays', toggle(f.blocked_weekdays, d).sort((a, b) => a - b))}>
                {label}
              </Chip>
            ))}
          </div>
          <p className="text-xs text-muted-foreground mt-1.5">{f.blocked_weekdays.length ? `Blocked: ${describeWeekdays(f.blocked_weekdays)}.` : 'Every day is open.'}</p>
        </fieldset>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="block text-sm font-medium mb-1">Handicap certificate</span>
            <select className="input" value={f.certificate_required} onChange={e => set('certificate_required', e.target.value as CertificateRule)}>
              {(Object.keys(CERTIFICATE_LABEL) as CertificateRule[]).map(k => (
                <option key={k} value={k}>{k === 'never' ? 'Not needed' : `Needed ${CERTIFICATE_LABEL[k].toLowerCase()}`}</option>
              ))}
            </select>
          </label>
          <label className="flex items-start gap-2.5 sm:pt-7">
            <input type="checkbox" className="mt-0.5" checked={f.guests_allowed} onChange={e => set('guests_allowed', e.target.checked)} />
            <span className="text-sm">
              <span className="font-medium">Visitors may bring guests</span>
              <span className="block text-xs text-muted-foreground">Guests pay your visitor rate at the shop.</span>
            </span>
          </label>
        </div>

        <div className="flex items-center justify-between gap-4 pt-2 border-t">
          <p className="text-xs text-muted-foreground pt-4">
            {agreement.status === 'proposed' ? `${partner} sees these terms before the agreement starts.` : 'Changes apply to new passes. Passes already issued keep their fee.'}
          </p>
          <button type="button" className="btn-primary mt-4" disabled={saving} onClick={save}>
            <Save size={15} /> {saving ? 'Saving…' : 'Save terms'}
          </button>
        </div>
      </div>
    </div>
  )
}

function AwayTerms({ agreement, terms, partner, onSaved }: { agreement: Agreement; terms: Terms | undefined; partner: string; onSaved: () => Promise<void> }) {
  const [saving, setSaving] = useState(false)

  const setApproval = async (mode: 'auto' | 'manual') => {
    if (!terms || terms.home_approval === mode) return
    setSaving(true)
    const { error } = await createClient().rpc('set_reciprocal_home_approval', { p_terms: terms.id, p_mode: mode })
    setSaving(false)
    if (error) return toast.error('Couldn’t change approval.', rpcErrorText(error))
    toast.success(mode === 'manual' ? `You’ll approve each pass for ${partner}.` : `Passes for ${partner} now go through on their own.`)
    await onSaved()
  }

  return (
    <div className="card">
      <div className="card-header">
        <div className="flex items-center gap-3">
          <Initials name={partner} size={34} />
          <div>
            <h3 className="font-semibold text-foreground">Your members at {partner}</h3>
            <p className="text-xs text-muted-foreground mt-0.5">{partner} sets these.</p>
          </div>
        </div>
      </div>
      <div className="card-body">
        {!terms ? (
          <p className="text-sm text-muted-foreground">They haven’t set terms yet.</p>
        ) : (
          <>
            <Fact label="18 holes">{formatKes(terms.fee_kes_18)}</Fact>
            <Fact label="9 holes">{terms.fee_kes_9 == null ? 'Not offered' : formatKes(terms.fee_kes_9)}</Fact>
            <Fact label="Visits">{terms.visits_per_period == null ? 'No limit' : `${terms.visits_per_period} a ${terms.period}`}</Fact>
            <Fact label="Membership types">{terms.eligible_types.map(t => MEMBERSHIP_TYPE_LABEL[t] ?? t).join(', ')}</Fact>
            <Fact label="Not on">{describeWeekdays(terms.blocked_weekdays)}</Fact>
            <Fact label="Handicap certificate">{terms.certificate_required === 'never' ? 'Not needed' : `Needed ${CERTIFICATE_LABEL[terms.certificate_required].toLowerCase()}`}</Fact>
            <Fact label="Guests">{terms.guests_allowed ? 'Allowed' : 'Not allowed'}</Fact>
            <Fact label="Book up to">{terms.advance_days} days ahead</Fact>

            <div className="mt-6">
              <p className="text-sm font-medium text-foreground mb-2">When a member asks for a pass</p>
              <div className="grid gap-2">
                {([
                  ['auto', 'Approve automatically', 'Any member in good standing gets the pass at once.'],
                  ['manual', 'I approve each one', 'Requests wait on the Requests tab and in the bell.'],
                ] as const).map(([mode, title, help]) => (
                  <label
                    key={mode}
                    className={cn('flex items-start gap-3 rounded-xl border px-4 py-3 cursor-pointer', saving && 'opacity-60')}
                    style={terms.home_approval === mode ? { borderColor: 'var(--color-accent-500)', borderWidth: 1.5 } : undefined}
                  >
                    <input type="radio" name={`approval-${agreement.id}`} className="mt-1" checked={terms.home_approval === mode} disabled={saving} onChange={() => setApproval(mode)} />
                    <span>
                      <span className="block text-sm font-medium text-foreground">{title}</span>
                      <span className="block text-xs text-muted-foreground">{help}</span>
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={cn('rounded-full border px-3 py-1 text-sm font-medium transition-colors', on ? 'text-foreground' : 'text-muted-foreground hover:text-foreground')}
      style={on ? { borderColor: 'var(--color-accent-500)', borderWidth: 1.5 } : undefined}
    >
      {children}
    </button>
  )
}
