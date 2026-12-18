import type { ReactNode } from 'react'
import { Inbox, Loader2, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

/**
 * A centred icon with a title, a line of help and an optional action: for
 * empty lists, failed loads and jobs in progress (busy shows a spinner).
 */
export function EmptyState({
  title,
  children,
  action,
  icon: Icon = Inbox,
  busy = false,
  className,
}: {
  title: ReactNode
  children?: ReactNode
  action?: ReactNode
  icon?: LucideIcon
  busy?: boolean
  className?: string
}) {
  const Shown = busy ? Loader2 : Icon
  return (
    <div className={cn('flex flex-col items-center justify-center gap-2 px-6 py-10 text-center', className)}>
      <Shown aria-hidden className={cn('mb-1 size-8 text-muted-foreground/60', busy && 'animate-spin')} strokeWidth={1.5} />
      <p className="font-semibold text-foreground">{title}</p>
      {children && <div className="max-w-sm text-sm text-muted-foreground">{children}</div>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  )
}
