/** Every ScoreCaddie club is in Kenya, so "today" means today in Nairobi. */
export const CLUB_TIME_ZONE = 'Africa/Nairobi'

const ymd = new Intl.DateTimeFormat('en-CA', {
  timeZone: CLUB_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

/**
 * Today's date in Nairobi as YYYY-MM-DD. Unlike toISOString(), which gives
 * the UTC day and is still yesterday until 03:00 in Kenya, and unlike the
 * browser's local day, this is right on a UTC server too.
 */
export function clubToday(now: Date = new Date()): string {
  return ymd.format(now)
}
