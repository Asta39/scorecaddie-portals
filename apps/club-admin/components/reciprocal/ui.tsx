'use client'

import type { ReactNode } from 'react'
import { X } from 'lucide-react'
import type { AgreementStatus, PassStatus } from '@/lib/reciprocal'
import { cn } from '@/lib/utils'

const AGREEMENT_BADGE: Record<AgreementStatus, [string, string]> = {
  proposed: ['badge-warning', 'Proposed'],
  active: ['badge-active', 'Active'],
  paused: ['badge-info', 'Paused'],
  ended: ['badge-suspended', 'Ended'],
}

export function AgreementBadge({ status }: { status: AgreementStatus }) {
  const [cls, label] = AGREEMENT_BADGE[status]
  return <span className={cn('badge', cls)}>{label}</span>
}

const PASS_BADGE: Record<PassStatus, [string, string]> = {
  requested: ['badge-warning', 'Waiting for you'],
  approved: ['badge-active', 'Approved'],
  declined: ['badge-suspended', 'Declined'],
  used: ['badge-info', 'Played'],
  expired: ['bg-muted text-muted-foreground', 'Expired'],
  revoked: ['badge-suspended', 'Cancelled'],
}

export function PassBadge({ status }: { status: PassStatus }) {
  const [cls, label] = PASS_BADGE[status]
  return <span className={cn('badge', cls)}>{label}</span>
}

/** A round initial for a club or person with no picture. */
export function Initials({ name, size = 40, className }: { name: string; size?: number; className?: string }) {
  const letters = name
    .split(/\s+/)
    .filter(w => /^[A-Za-z]/.test(w) && !['Golf', 'Club', 'Country', '&', 'and', 'of'].includes(w))
    .slice(0, 2)
    .map(w => w[0])
    .join('')
    .toUpperCase()
  return (
    <div
      className={cn('shrink-0 rounded-full flex items-center justify-center font-bold', className)}
      style={{ width: size, height: size, fontSize: size * 0.36, background: 'var(--color-accent-50)', color: 'var(--color-accent-700)' }}
      aria-hidden
    >
      {letters || '?'}
    </div>
  )
}

export function SectionTitle({ children, count, action }: { children: ReactNode; count?: number; action?: ReactNode }) {
  return (
    <div className="flex items-end justify-between gap-4 mb-3">
      <h2 className="text-[15px] font-semibold text-foreground">
        {children}
        {count != null && <span className="ml-1.5 font-normal text-muted-foreground tnum">{count}</span>}
      </h2>
      {action}
    </div>
  )
}

export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  return (
    <div className="modal-overlay p-4" onClick={onClose} role="presentation">
      <div
        className={cn('modal w-full rounded-2xl shadow-2xl max-h-[85vh] flex flex-col', wide ? 'max-w-2xl' : 'max-w-md')}
        onClick={e => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="flex items-center justify-between px-6 pt-5 pb-3">
          <h2 className="text-lg font-semibold text-foreground">{title}</h2>
          <button type="button" onClick={onClose} className="text-muted-foreground hover:text-foreground" aria-label="Close">
            <X size={20} />
          </button>
        </div>
        <div className="px-6 pb-6 overflow-y-auto">{children}</div>
      </div>
    </div>
  )
}

/** A labelled row of read-only facts. */
export function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-2 border-b last:border-b-0">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-sm font-medium text-foreground text-right">{children}</span>
    </div>
  )
}
