import { AlertTriangle } from 'lucide-react'

export type OutdatedNetScore = {
  entryId: string
  playerName: string
  netScore: number
  /** The playing handicap the net score was worked out with. */
  usedHandicap: number
  playingHandicap: number | null
  certified: boolean
}

/**
 * Players whose playing handicap changed after their card was saved. The net
 * score stays as it was until the card is saved again; the club decides.
 */
export function OutdatedNetScores({ items, onOpenScorecard }: {
  items: OutdatedNetScore[]
  onOpenScorecard: (entryId: string) => void
}) {
  if (items.length === 0) return null
  return (
    <div role="status" className="card p-4 mb-6 flex items-start gap-3">
      <AlertTriangle aria-hidden size={18} className="mt-0.5 shrink-0 text-amber-600" />
      <div className="min-w-0 flex-1 text-sm">
        <p className="font-semibold text-foreground">
          {items.length === 1 ? 'A net score uses an old playing handicap' : `${items.length} net scores use an old playing handicap`}
        </p>
        <p className="text-muted-foreground">
          The net score, points and position change only when the scorecard is saved again.
        </p>
        <ul className="mt-3 space-y-2">
          {items.map(item => (
            <li key={item.entryId} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
              <span className="text-foreground">
                <span className="font-semibold">{item.playerName}</span>: net {item.netScore} off {item.usedHandicap}, now plays off {item.playingHandicap ?? 0}.
                {!item.certified && ' The card isn’t certified: if they’re still playing, it updates with their next score. Saving it here certifies it.'}
              </span>
              <button type="button" onClick={() => onOpenScorecard(item.entryId)} className="btn-secondary text-xs">
                Open scorecard
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
