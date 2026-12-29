// Playing handicaps on competition entries: the strokes a player gets.
//
// The database works the number out when a player enters and a club admin can
// correct it. Net scores and points are worked out from it only when a
// scorecard is saved, so a correction leaves an existing result as it was.

export const MIN_PLAYING_HANDICAP = -10
export const MAX_PLAYING_HANDICAP = 54

/** The whole number typed in, or null if it isn't one from -10 to 54. */
export function parsePlayingHandicap(text: string): number | null {
  const t = text.trim()
  if (!/^-?\d+$/.test(t)) return null
  const n = Number(t)
  if (n < MIN_PLAYING_HANDICAP || n > MAX_PLAYING_HANDICAP) return null
  return n === 0 ? 0 : n // "-0" is 0
}

export type ScoredResult = {
  gross_score: number | null
  net_score: number | null
  result_status: string
}

/** Out of the running, so the net score no longer counts. */
const OUT = new Set(['dsq', 'dnf', 'wdr'])

/**
 * The playing handicap a result was scored with: in every format the database
 * sets net to gross minus the playing handicap. Null when there's no score yet
 * or the player is out.
 */
export function scoredWith(result: ScoredResult | null | undefined): number | null {
  if (!result || result.gross_score == null || result.net_score == null) return null
  if (OUT.has(result.result_status)) return null
  return Math.round((result.gross_score - result.net_score) * 10) / 10
}

/** True when a result was scored with a different number from the entry's. No number plays off 0. */
export function isNetScoreOutdated(playingHandicap: number | null, result: ScoredResult | null | undefined): boolean {
  const used = scoredWith(result)
  return used !== null && used !== (playingHandicap ?? 0)
}
