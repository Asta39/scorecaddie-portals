/**
 * Reciprocal play: shapes and pure helpers shared by the Reciprocal page,
 * the Members page and the tee sheet. The names follow the shared contract
 * in docs/reciprocal-play/contract.md; the SQL lives in the app repo.
 */

export type AgreementStatus = 'proposed' | 'active' | 'paused' | 'ended'

export type Agreement = {
  id: string
  club_a: string
  club_b: string
  status: AgreementStatus
  proposed_by_club: string | null
  proposed_by: string | null
  accepted_by: string | null
  accepted_at: string | null
  starts_on: string | null
  ends_on: string | null
  distance_km: number | null
  created_at: string
  updated_at: string | null
}

export type CertificateRule = 'never' | 'weekends' | 'always'

export type Terms = {
  id: string
  agreement_id: string
  host_club_id: string
  fee_kes_18: number
  fee_kes_9: number | null
  visits_per_period: number | null
  period: 'month' | 'year'
  eligible_types: string[]
  blocked_weekdays: number[]
  certificate_required: CertificateRule
  guests_allowed: boolean
  advance_days: number
  home_approval: 'auto' | 'manual'
  updated_at: string | null
}

/** Every field upsert_reciprocal_terms accepts (all but home_approval). */
export type HostTermsInput = Pick<
  Terms,
  | 'fee_kes_18'
  | 'fee_kes_9'
  | 'visits_per_period'
  | 'period'
  | 'eligible_types'
  | 'blocked_weekdays'
  | 'certificate_required'
  | 'guests_allowed'
  | 'advance_days'
>

export type PassStatus = 'requested' | 'approved' | 'declined' | 'used' | 'expired' | 'revoked'

export type Pass = {
  id: string
  token: string
  code: string
  player_id: string
  home_club_id: string
  host_club_id: string
  terms_id: string
  booking_id: string | null
  play_date: string
  holes: 9 | 18
  fee_kes: number
  status: PassStatus
  decided_by: string | null
  decided_at: string | null
  handicap_index: number | null
  handicap_as_of: string | null
  created_at: string
}

export type Visit = {
  id: string
  pass_id: string
  player_id: string
  home_club_id: string
  host_club_id: string
  played_on: string
  checked_in_by: string | null
  rate_kes: number
  payment: string
  payment_reference: string | null
  created_at: string
}

export type OffPlatformPartner = {
  id: string
  club_id: string
  name: string
  location: string | null
  notes: string | null
}

export type PassProblem =
  | 'wrong_club'
  | 'wrong_date'
  | 'not_approved'
  | 'already_used'
  | 'expired'
  | 'revoked'
  | 'not_good_standing'

/** What preview_reciprocal_pass returns. */
export type PassPreview = {
  pass_id: string
  player_name: string | null
  player_photo_url: string | null
  home_club_name: string | null
  good_standing: boolean
  membership_type: string | null
  handicap_index: number | null
  handicap_as_of: string | null
  play_date: string
  holes: number
  fee_kes: number
  visits_used: number | null
  visits_cap: number | null
  status: PassStatus
  problem: PassProblem | null
}

/** One row of reciprocal_report. */
export type ReportRow = {
  partner_club_id: string
  partner_name: string
  visits_in: number
  visits_out: number
  fees_in_kes: number
  balance: number
}

export type PartnerClub = { id: string; name: string; location: string | null; course_id: string | null }

// ── Constants ───────────────────────────────────────────────────────────────

/** Values of player_club_memberships.membership_type. */
export const MEMBERSHIP_TYPES = ['full', 'social', 'junior', 'guest', 'honorary'] as const

export const MEMBERSHIP_TYPE_LABEL: Record<string, string> = {
  full: 'Full',
  social: 'Social',
  junior: 'Junior',
  guest: 'Guest',
  honorary: 'Honorary',
}

/** ISO weekdays, 1 = Monday … 7 = Sunday. */
export const WEEKDAYS: [number, string][] = [
  [1, 'Mon'], [2, 'Tue'], [3, 'Wed'], [4, 'Thu'], [5, 'Fri'], [6, 'Sat'], [7, 'Sun'],
]

export const CERTIFICATE_LABEL: Record<CertificateRule, string> = {
  never: 'Never',
  weekends: 'At weekends',
  always: 'Always',
}

export const PASS_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
export const PASS_URL_PREFIX = 'scorecaddie://pass/'

export const PROBLEM_TITLE: Record<PassProblem, string> = {
  wrong_club: 'This pass is for another club',
  wrong_date: 'This pass is for another day',
  not_approved: 'Not approved yet',
  already_used: 'Already used',
  expired: 'This pass has expired',
  revoked: 'This pass was cancelled',
  not_good_standing: 'Not in good standing',
}

/** One line telling the starter what to do about each problem. */
export function problemMessage(problem: PassProblem, preview?: Pick<PassPreview, 'play_date' | 'home_club_name'>): string {
  const home = preview?.home_club_name ?? 'their home club'
  switch (problem) {
    case 'wrong_club':
      return 'The visitor booked a reciprocal round at a different course. They can’t use this pass here.'
    case 'wrong_date':
      return preview?.play_date
        ? `The pass is for ${formatDay(preview.play_date)}, not today. Ask them to rebook for today in the app.`
        : 'The pass is for a different day. Ask them to rebook for today in the app.'
    case 'not_approved':
      return `${home} hasn’t approved this pass. Ask the visitor to check the app, or charge the visitor rate.`
    case 'already_used':
      return 'Someone has already checked in with this pass. Each pass is good for one round.'
    case 'expired':
      return 'The day on this pass has passed. Ask the visitor to request a new pass.'
    case 'revoked':
      return `${home} cancelled this pass. Charge the visitor rate if they still want to play.`
    case 'not_good_standing':
      return `${home} no longer lists them as a member in good standing. Charge the visitor rate, or ask them to settle with their club.`
  }
}

// ── Helpers ─────────────────────────────────────────────────────────────────

const kesFormat = new Intl.NumberFormat('en-KE', { maximumFractionDigits: 0 })

export function formatKes(n: number | null | undefined): string {
  return n == null ? '—' : `KSh ${kesFormat.format(n)}`
}

/** "Wed 23 Dec" for a yyyy-mm-dd date, read as a local calendar day. */
export function formatDay(ymd: string): string {
  const d = new Date(`${ymd}T00:00:00`)
  return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
}

export function todayYmd(now: Date = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`
}

/** The other club in an agreement. */
export function partnerOf(a: Pick<Agreement, 'club_a' | 'club_b'>, clubId: string): string {
  return a.club_a === clubId ? a.club_b : a.club_a
}

/** Great-circle distance in km, the same formula as reciprocal_km_between. */
export function kmBetween(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const rad = (d: number) => (d * Math.PI) / 180
  const dLat = rad(lat2 - lat1)
  const dLon = rad(lon2 - lon1)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLon / 2) ** 2
  return 2 * 6371 * Math.asin(Math.sqrt(h))
}

export function formatKm(km: number | null | undefined): string {
  if (km == null) return 'Distance unknown'
  return km < 10 ? `${km.toFixed(1)} km away` : `${Math.round(km)} km away`
}

/**
 * What a starter typed or the camera read, as the argument for
 * preview_reciprocal_pass: the token from a scorecaddie://pass/<token> QR,
 * or a six-character code in capitals. Null when it can't be either.
 */
export function parsePassInput(raw: string): string | null {
  const s = raw.trim()
  if (!s) return null
  if (s.toLowerCase().startsWith(PASS_URL_PREFIX)) {
    const token = s.slice(PASS_URL_PREFIX.length).split(/[?#/]/)[0]
    return token.length >= 16 ? token : null
  }
  const code = s.toUpperCase().replace(/[\s-]/g, '')
  if (code.length === 6 && [...code].every(c => PASS_CODE_ALPHABET.includes(c))) return code
  // A bare token (some scanners drop the scheme).
  if (/^[A-Za-z0-9_-]{32,}$/.test(s)) return s
  return null
}

/** "Wednesdays", "Saturdays and Sundays", "Mon, Wed and Fri". */
export function describeWeekdays(days: number[]): string {
  if (!days.length) return 'None'
  const long = ['Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays', 'Sundays']
  const names = [...days].sort((a, b) => a - b).map(d => (days.length > 2 ? WEEKDAYS[d - 1][1] : long[d - 1]))
  return names.length === 1 ? names[0] : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`
}

/** One line summing up a direction's terms, for lists. */
export function summariseTerms(t: Terms): string {
  const parts = [`${formatKes(t.fee_kes_18)} for 18`]
  parts.push(t.fee_kes_9 == null ? 'no 9-hole rate' : `${formatKes(t.fee_kes_9)} for 9`)
  parts.push(t.visits_per_period == null ? 'no visit cap' : `${t.visits_per_period} a ${t.period}`)
  if (t.blocked_weekdays.length) parts.push(`not on ${describeWeekdays(t.blocked_weekdays)}`)
  return parts.join(' · ')
}

/**
 * A yyyy-mm-dd date from a roster CSV's paid_until cell. Takes 2027-03-31,
 * 31/03/2027 (day first, as Kenyan clubs write it) and 31-03-2027. Null for
 * empty or unreadable cells.
 */
export function parsePaidUntil(raw: unknown): string | null {
  if (raw == null) return null
  const s = String(raw).trim()
  if (!s) return null
  let y: number, m: number, d: number
  let hit = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/)
  if (hit) {
    ;[y, m, d] = [Number(hit[1]), Number(hit[2]), Number(hit[3])]
  } else if ((hit = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/))) {
    ;[d, m, y] = [Number(hit[1]), Number(hit[2]), Number(hit[3])]
  } else {
    return null
  }
  const date = new Date(Date.UTC(y, m - 1, d))
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) return null
  return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`
}

/**
 * A roster CSV's membership type cell as a membership_type value. Takes the
 * five types in any case, with or without "member" or "membership" after
 * them, plus the names Kenyan clubs commonly use for them: Ordinary or
 * Playing for full, Non-playing for social, and the British Honourary.
 * Null for empty or unrecognised cells.
 */
export function parseMembershipType(raw: unknown): (typeof MEMBERSHIP_TYPES)[number] | null {
  if (raw == null) return null
  const s = String(raw).trim().toLowerCase()
    .replace(/[\s_-]+/g, ' ')
    .replace(/\s+(member|members|membership)$/, '')
  if (!s) return null
  const synonyms: Record<string, (typeof MEMBERSHIP_TYPES)[number]> = {
    ordinary: 'full', playing: 'full', 'full playing': 'full',
    'non playing': 'social', nonplaying: 'social',
    honourary: 'honorary',
  }
  if ((MEMBERSHIP_TYPES as readonly string[]).includes(s)) return s as (typeof MEMBERSHIP_TYPES)[number]
  return synonyms[s] ?? null
}

/** Good standing as reciprocal_good_standing defines it. */
export function inGoodStanding(m: { status: string; renewal_date: string | null }, today: string = todayYmd()): boolean {
  return m.status === 'active' && (m.renewal_date == null || m.renewal_date >= today)
}

// ── Reports ─────────────────────────────────────────────────────────────────

/** A calendar month as the from/to dates reciprocal_report takes. */
export type Month = { key: string; label: string; from: string; to: string }

/** The last `count` calendar months, oldest first, ending with this one. */
export function lastMonths(count: number, now: Date = new Date()): Month[] {
  const out: Month[] = []
  for (let i = count - 1; i >= 0; i--) {
    const first = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const last = new Date(first.getFullYear(), first.getMonth() + 1, 0)
    out.push({
      key: todayYmd(first).slice(0, 7),
      label: first.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }),
      from: todayYmd(first),
      to: todayYmd(last),
    })
  }
  return out
}

export type MonthlyReportRow = ReportRow & { month: string }

function csvCell(v: string | number): string {
  const s = String(v)
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

/** The committee's CSV: one row per partner per month, then a total per partner. */
export function reportCsv(rows: MonthlyReportRow[]): string {
  const header = ['Month', 'Partner club', 'Their members visiting us', 'Our members visiting them', 'Balance', 'Fees collected (KSh)']
  const lines = [header.join(',')]
  for (const r of rows) {
    lines.push([r.month, r.partner_name, r.visits_in, r.visits_out, r.balance, r.fees_in_kes].map(csvCell).join(','))
  }
  for (const t of totalsByPartner(rows)) {
    lines.push(['Total', t.partner_name, t.visits_in, t.visits_out, t.balance, t.fees_in_kes].map(csvCell).join(','))
  }
  return lines.join('\n') + '\n'
}

export function totalsByPartner(rows: ReportRow[]): ReportRow[] {
  const by = new Map<string, ReportRow>()
  for (const r of rows) {
    const t = by.get(r.partner_club_id) ?? { ...r, visits_in: 0, visits_out: 0, fees_in_kes: 0, balance: 0 }
    t.visits_in += r.visits_in
    t.visits_out += r.visits_out
    t.fees_in_kes += r.fees_in_kes
    t.balance += r.balance
    by.set(r.partner_club_id, t)
  }
  return [...by.values()].sort((a, b) => a.partner_name.localeCompare(b.partner_name))
}
