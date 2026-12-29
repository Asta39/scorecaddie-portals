'use client'

import { useState } from 'react'
import { RefreshCw } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import {
  MAX_PLAYING_HANDICAP, MIN_PLAYING_HANDICAP, parsePlayingHandicap, scoredWith, type ScoredResult,
} from '@/lib/playing-handicap'

type Props = {
  playerName: string
  handicapIndex: number | null
  playingHandicap: number | null
  /** The player's result, if they have one. */
  result?: ScoredResult & { certified?: boolean }
  /** Saves the number. Resolves to what went wrong, or null once it's saved. */
  onSave: (value: number) => Promise<string | null>
  onClose: () => void
}

/** Correct one player's playing handicap. Mount it to open it. */
export function PlayingHandicapDialog({ playerName, handicapIndex, playingHandicap, result, onSave, onClose }: Props) {
  const [text, setText] = useState(playingHandicap == null ? '' : String(playingHandicap))
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const used = scoredWith(result)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (saving) return
    const value = parsePlayingHandicap(text)
    if (value === null) {
      setError(`Enter a whole number from ${MIN_PLAYING_HANDICAP} to ${MAX_PLAYING_HANDICAP}.`)
      return
    }
    if (value === playingHandicap) {
      onClose()
      return
    }
    setSaving(true)
    setError(null)
    const problem = await onSave(value)
    setSaving(false)
    if (problem) setError(problem)
    else onClose()
  }

  return (
    <Dialog open onOpenChange={open => { if (!open && !saving) onClose() }}>
      <DialogContent className="p-6 ring-border">
        <form onSubmit={submit} noValidate className="space-y-4">
          <DialogHeader>
            <DialogTitle className="pr-8 leading-snug font-semibold">Playing handicap for {playerName}</DialogTitle>
            <DialogDescription>
              {handicapIndex == null ? 'No handicap index yet' : `Handicap index ${handicapIndex}`}
              {playingHandicap == null && ', plays off 0 until you set a number'}.
            </DialogDescription>
          </DialogHeader>

          <div>
            <label htmlFor="playing-handicap" className="block text-sm font-semibold text-foreground mb-2">Playing handicap</label>
            <input
              id="playing-handicap"
              type="number"
              min={MIN_PLAYING_HANDICAP}
              max={MAX_PLAYING_HANDICAP}
              step={1}
              autoFocus
              onFocus={e => e.target.select()}
              value={text}
              onChange={e => { setText(e.target.value); setError(null) }}
              aria-invalid={error != null}
              aria-describedby={error ? 'playing-handicap-error' : 'playing-handicap-help'}
              className="input"
            />
            {error
              ? <p id="playing-handicap-error" role="alert" className="mt-2 text-sm text-destructive">{error}</p>
              : <p id="playing-handicap-help" className="mt-2 text-xs text-muted-foreground">
                  A whole number from {MIN_PLAYING_HANDICAP} to {MAX_PLAYING_HANDICAP}. For a plus handicap use a minus: +2 is -2.
                </p>}
          </div>

          {used !== null && result && (
            <p className="border-l-4 border-amber-400 pl-3 text-sm text-foreground">
              The net score of {result.net_score} was worked out off {used}. Saving here doesn&apos;t change it.{' '}
              {result.certified === false
                ? 'If they’re still playing, it updates with their next score.'
                : 'To update it, open the scorecard afterwards and save it again.'}
            </p>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} disabled={saving} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? <><RefreshCw className="animate-spin" size={14} /> Saving…</> : 'Save'}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
