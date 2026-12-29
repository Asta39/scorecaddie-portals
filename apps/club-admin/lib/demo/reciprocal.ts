/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Reciprocal play in demo mode: the contract's demo story for Karen Country
 * Club (docs/reciprocal-play/contract.md, "Demo data"), and stand-ins for the
 * contract's functions that read and change it in memory.
 *
 *   - Sigona ↔ Karen: active, a month of visits both ways.
 *   - Muthaiga ↔ Karen: active, Karen approves its members' passes by hand.
 *   - Limuru → Karen: proposed by Limuru, waiting for Karen.
 *   - Arusha Gymkhana: off-platform, listed by name.
 *   - One pending pass request from a Karen member to Muthaiga.
 *
 * Check-in codes (typed on the Reciprocal › Check-in tab):
 *   SGNA42  a Sigona member booked today: checks in
 *   USED42  already checked in this morning
 *   MTG9WK  a Muthaiga member booked for tomorrow
 *   XPRD77  expired last week
 *   NGS3TB  a Sigona member whose subscription has lapsed
 *   WRG8CL  a Karen member's pass for Sigona (another club's pass)
 */
import type { DemoDb, Row } from './fixtures'

export const DEMO_PASS_CODE = 'SGNA42'

export const DEMO_PASS_CODES: { code: string; note: string }[] = [
  { code: 'SGNA42', note: 'Sigona member, booked today' },
  { code: 'USED42', note: 'already used' },
  { code: 'MTG9WK', note: 'booked for tomorrow' },
  { code: 'XPRD77', note: 'expired' },
  { code: 'NGS3TB', note: 'lapsed membership' },
  { code: 'WRG8CL', note: 'pass for another club' },
]

type Club = { id: string; name: string; location: string; lat: number; lon: number; brand: string }

const KAREN_COORDS = { lat: -1.3236, lon: 36.7156 }

/** Other clubs on ScoreCaddie. Muthaiga, Royal Nairobi and Vipingo ids match the leaderboard golfers' clubs. */
export const DEMO_PARTNER_CLUBS: Club[] = [
  { id: 'demo-club-sigona', name: 'Sigona Golf Club', location: 'Kikuyu, Kiambu', lat: -1.2266, lon: 36.6627, brand: '#1b5e20' },
  { id: 'demo-club-muthaiga', name: 'Muthaiga Golf Club', location: 'Muthaiga, Nairobi', lat: -1.2462, lon: 36.8355, brand: '#7b1f1f' },
  { id: 'demo-club-limuru', name: 'Limuru Country Club', location: 'Limuru, Kiambu', lat: -1.108, lon: 36.642, brand: '#0d47a1' },
  { id: 'demo-club-royal-nairobi', name: 'Royal Nairobi Golf Club', location: 'Upper Hill, Nairobi', lat: -1.3066, lon: 36.8, brand: '#4a148c' },
  { id: 'demo-club-windsor', name: 'Windsor Golf Hotel & Country Club', location: 'Ridgeways, Nairobi', lat: -1.2066, lon: 36.858, brand: '#33691e' },
  { id: 'demo-club-vipingo', name: 'Vipingo Ridge', location: 'Kilifi', lat: -3.8167, lon: 39.8, brand: '#006064' },
  { id: 'demo-club-nyali', name: 'Nyali Golf & Country Club', location: 'Nyali, Mombasa', lat: -4.036, lon: 39.709, brand: '#bf360c' },
]

/** Golfers from partner clubs who visit Karen. */
const VISITORS: [id: string, name: string, hi: number, club: string, renewal: number][] = [
  ['demo-v1', 'Wilson Kiprotich', 14.2, 'demo-club-sigona', 120],
  ['demo-v2', 'Agnes Wangari', 21.5, 'demo-club-sigona', 200],
  ['demo-v3', 'Collins Mutai', 9.7, 'demo-club-sigona', 90],
  ['demo-v4', 'Hannah Njambi', 18.9, 'demo-club-sigona', -12],
  ['demo-v5', 'Rebecca Auma', 11.3, 'demo-club-muthaiga', 150],
  ['demo-v6', 'Martin Cheruiyot', 16.8, 'demo-club-sigona', 170],
  ['demo-v7', 'Edith Nyokabi', 24.4, 'demo-club-sigona', 60],
]

const pad = (n: number) => String(n).padStart(2, '0')
const ymd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const isoWeekday = (d: Date) => d.getDay() || 7

function km(a: { lat: number; lon: number }, b: { lat: number; lon: number }) {
  const rad = (d: number) => (d * Math.PI) / 180
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lon - a.lon) / 2) ** 2
  return Math.round(2 * 6371 * Math.asin(Math.sqrt(h)) * 10) / 10
}

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
/** A made-up but valid pass code and token for the n-th generated pass. */
function codeFor(n: number) {
  let x = (n + 7) * 2654435761
  let s = ''
  for (let i = 0; i < 6; i++) {
    s += ALPHABET[Math.abs(x) % ALPHABET.length]
    x = Math.floor(x / ALPHABET.length) + i * 31
  }
  return s
}
const tokenFor = (code: string) => `demo${code}${'x'.repeat(28)}`.slice(0, 34)

function terms(id: string, agreementId: string, host: string, t: Partial<Row> = {}): Row {
  return {
    id,
    agreement_id: agreementId,
    host_club_id: host,
    fee_kes_18: 0,
    fee_kes_9: null,
    visits_per_period: null,
    period: 'month',
    eligible_types: ['full'],
    blocked_weekdays: [],
    certificate_required: 'never',
    guests_allowed: false,
    advance_days: 14,
    home_approval: 'auto',
    updated_at: null,
    ...t,
  }
}

/**
 * Adds the reciprocal tables and the people, bookings and notifications they
 * need to a demo database built by buildDemoDb.
 */
export function addReciprocalDemo(db: DemoDb, now: Date, home: { id: string; course_id: string }, adminId: string, memberIds: string[]) {
  const at = (days: number, h = 0, m = 0) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + days, h, m)
  const iso = (days: number, h = 0, m = 0) => at(days, h, m).toISOString()
  const date = (days: number) => ymd(at(days))
  const homeId = home.id

  // ── Clubs, courses and coordinates ──
  db.clubs.push(...DEMO_PARTNER_CLUBS.map(c => ({
    id: c.id,
    name: c.name,
    location: c.location,
    region: c.location.split(', ').pop(),
    course_id: `demo-course-${c.id.replace('demo-club-', '')}`,
    brand_color: c.brand,
    created_at: '2025-03-01T08:00:00.000Z',
  })))
  const karenCourse = db.Course.find(c => c.id === home.course_id)
  if (karenCourse) Object.assign(karenCourse, { latitude: KAREN_COORDS.lat, longitude: KAREN_COORDS.lon })
  db.Course.push(...DEMO_PARTNER_CLUBS.map(c => ({
    id: `demo-course-${c.id.replace('demo-club-', '')}`,
    name: c.name,
    holesCount: 18,
    latitude: c.lat,
    longitude: c.lon,
  })))
  const distance = (clubId: string) => km(KAREN_COORDS, DEMO_PARTNER_CLUBS.find(c => c.id === clubId)!)

  // ── Membership types and paid-until dates for Karen's own members ──
  const renewal = date(103) // the end of the club year, about three months out
  db.player_club_memberships.forEach((m, i) => {
    if (m.club_id !== homeId) return
    m.membership_type = [8, 17].includes(i) ? 'social' : [13, 16].includes(i) ? 'junior' : 'full'
    m.renewal_date = m.status !== 'active' ? null : i % 13 === 7 ? date(-20) : renewal
  })

  // ── Visitors from partner clubs ──
  for (const [id, name, hi, club, renews] of VISITORS) {
    if (!db.User.some(u => u.id === id)) {
      db.User.push({ id, name, email: `${name.toLowerCase().replace(/ /g, '.')}@example.com`, role: 'player', handicapIndex: hi, profileImage: null })
    }
    db.player_club_memberships.push({
      id: `demo-pcm-${id}`, player_id: id, club_id: club, status: 'active', membership_type: 'full',
      renewal_date: date(renews), joined_at: '2023-05-01T09:00:00.000Z',
    })
  }
  const tom = db.player_club_memberships.find(m => m.player_id === 'demo-k1')
  if (tom) Object.assign(tom, { membership_type: 'full', renewal_date: date(160) })

  // ── Agreements and terms ──
  const agreement = (id: string, partner: string, status: string, proposedBy: string, startsDaysAgo: number | null): Row => {
    const [a, b] = [homeId, partner].sort()
    return {
      id, club_a: a, club_b: b, status,
      proposed_by_club: proposedBy, proposed_by: proposedBy === homeId ? adminId : `admin-${partner}`,
      accepted_by: status === 'proposed' ? null : proposedBy === homeId ? `admin-${partner}` : adminId,
      accepted_at: startsDaysAgo == null ? null : iso(-startsDaysAgo, 10, 0),
      starts_on: startsDaysAgo == null ? null : date(-startsDaysAgo),
      ends_on: null,
      distance_km: distance(partner),
      created_at: iso(-(startsDaysAgo ?? 0) - 6, 9, 30),
      updated_at: iso(-(startsDaysAgo ?? 2), 10, 0),
    }
  }
  db.reciprocal_agreements = [
    agreement('demo-agr-sigona', 'demo-club-sigona', 'active', homeId, 240),
    agreement('demo-agr-muthaiga', 'demo-club-muthaiga', 'active', 'demo-club-muthaiga', 150),
    agreement('demo-agr-limuru', 'demo-club-limuru', 'proposed', 'demo-club-limuru', null),
  ]
  db.reciprocal_agreements[2].created_at = iso(-2, 15, 40)

  db.reciprocal_terms = [
    // Karen members at Sigona: as the contract's demo story sets them.
    terms('demo-terms-sigona-host', 'demo-agr-sigona', 'demo-club-sigona', {
      fee_kes_18: 1500, fee_kes_9: 900, visits_per_period: 2, period: 'month', eligible_types: ['full'],
      blocked_weekdays: [3], certificate_required: 'weekends', advance_days: 14, home_approval: 'auto',
    }),
    // Sigona members at Karen: Karen's own host terms.
    terms('demo-terms-sigona-karen', 'demo-agr-sigona', homeId, {
      fee_kes_18: 2000, fee_kes_9: 1200, visits_per_period: 2, period: 'month', eligible_types: ['full'],
      blocked_weekdays: [6], certificate_required: 'never', guests_allowed: true, advance_days: 7, home_approval: 'auto',
    }),
    // Karen members at Muthaiga: no 9-hole rate, Karen approves by hand.
    terms('demo-terms-muthaiga-host', 'demo-agr-muthaiga', 'demo-club-muthaiga', {
      fee_kes_18: 2500, fee_kes_9: null, visits_per_period: 2, period: 'month', eligible_types: ['full'],
      certificate_required: 'always', advance_days: 14, home_approval: 'manual',
    }),
    terms('demo-terms-muthaiga-karen', 'demo-agr-muthaiga', homeId, {
      fee_kes_18: 2000, fee_kes_9: 1200, visits_per_period: 2, period: 'month', eligible_types: ['full', 'junior'],
      advance_days: 7, home_approval: 'auto',
    }),
    // Limuru filled in its side when it proposed; Karen's side is still the default.
    terms('demo-terms-limuru-host', 'demo-agr-limuru', 'demo-club-limuru', {
      fee_kes_18: 1800, fee_kes_9: 1000, visits_per_period: 3, period: 'month', eligible_types: ['full', 'social'],
      blocked_weekdays: [6, 7], certificate_required: 'never', advance_days: 10,
    }),
    terms('demo-terms-limuru-karen', 'demo-agr-limuru', homeId),
  ]

  db.reciprocal_offplatform_partners = [{
    id: 'demo-off-arusha', club_id: homeId, name: 'Arusha Gymkhana Club', location: 'Arusha, Tanzania',
    notes: 'Members bring a letter of introduction from the office. Pay the green fee in the pro shop.',
    created_at: '2024-02-10T09:00:00.000Z',
  }]

  // ── Passes and visits ──
  const passes: Row[] = []
  const visits: Row[] = []
  let n = 0
  const pass = (p: Partial<Row> & { player_id: string; home_club_id: string; host_club_id: string; play_date: string; status: string }) => {
    const code = p.code ?? codeFor(++n)
    const termsRow = db.reciprocal_terms.find(t => t.host_club_id === p.host_club_id && [p.home_club_id, p.host_club_id].every(c => {
      const a = db.reciprocal_agreements.find(x => x.id === t.agreement_id)!
      return a.club_a === c || a.club_b === c
    }))!
    const hi = db.User.find(u => u.id === p.player_id)?.handicapIndex ?? null
    const row: Row = {
      id: p.id ?? `demo-pass-${code.toLowerCase()}`,
      token: tokenFor(code),
      code,
      terms_id: termsRow.id,
      booking_id: null,
      holes: 18,
      fee_kes: termsRow.fee_kes_18,
      decided_by: null,
      decided_at: null,
      handicap_index: hi,
      handicap_as_of: iso(-1, 6, 0),
      created_at: iso(-3, 19, 0),
      ...p,
    }
    passes.push(row)
    return row
  }
  const visit = (pa: Row, h = 7, m = 10) => {
    const d = new Date(`${pa.play_date}T00:00:00`)
    visits.push({
      id: `demo-visit-${pa.id}`,
      pass_id: pa.id,
      player_id: pa.player_id,
      home_club_id: pa.home_club_id,
      host_club_id: pa.host_club_id,
      played_on: pa.play_date,
      checked_in_by: pa.host_club_id === homeId ? adminId : `admin-${pa.host_club_id}`,
      rate_kes: pa.fee_kes,
      payment: 'at_shop',
      payment_reference: null,
      created_at: new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, m).toISOString(),
    })
  }

  // A month of visits both ways with Sigona, and a few with Muthaiga.
  // The cap is 2 a calendar month, and late in the month all of these fall in
  // it: at most two visits each, and one for those with a pass today (v1, v2, v4).
  const sigonaIn = ['demo-v6', 'demo-v3', 'demo-v1', 'demo-v7', 'demo-v4', 'demo-v2', 'demo-v6', 'demo-v3']
  const inDays = [-3, -6, -9, -13, -17, -20, -24, -27]
  inDays.forEach((d, i) => {
    let day = at(d)
    if (isoWeekday(day) === 6) day = at(d - 1) // Karen blocks Saturdays for Sigona
    const pa = pass({ player_id: sigonaIn[i], home_club_id: 'demo-club-sigona', host_club_id: homeId, play_date: ymd(day), status: 'used', created_at: iso(d - 4, 18, 0) })
    visit(pa, 7 + (i % 4), (i * 13) % 60)
  })
  const outDays = [-2, -4, -5, -8, -11, -12, -15, -18, -22, -25, -29]
  outDays.forEach((d, i) => {
    let day = at(d)
    if (isoWeekday(day) === 3) day = at(d - 1) // Sigona blocks Wednesdays
    const pa = pass({ player_id: memberIds[(i * 3) % memberIds.length], home_club_id: homeId, host_club_id: 'demo-club-sigona', play_date: ymd(day), status: 'used', created_at: iso(d - 5, 20, 0) })
    visit(pa, 7 + (i % 3), (i * 17) % 60)
  })
  ;[-7, -19].forEach((d, i) => {
    const pa = pass({ player_id: memberIds[(i * 7 + 2) % memberIds.length], home_club_id: homeId, host_club_id: 'demo-club-muthaiga', play_date: date(d), status: 'used', decided_by: adminId, decided_at: iso(d - 3, 9, 0) })
    visit(pa, 8, 0)
  })
  ;[-10, -23].forEach((d, i) => {
    const pa = pass({ player_id: i ? 'demo-k1' : 'demo-v5', home_club_id: 'demo-club-muthaiga', host_club_id: homeId, play_date: date(d), status: 'used' })
    visit(pa, 9, 30)
  })

  // Visitors at Karen today and soon: the check-in codes.
  const visitorBooking = (id: string, day: string, time: string, player: string, pa: Row) => {
    db.casual_tee_time_bookings.push({
      id, course_id: home.course_id, booking_date: day, tee_time: time, status: 'CONFIRMED', user_id: player,
      created_at: iso(-2, 20, 0), rate_type: 'reciprocal', fee_kes: pa.fee_kes, pass_id: pa.id,
    })
    db.casual_tee_time_players.push({ id: `${id}-p1`, booking_id: id, user_id: player, custom_name: null })
    pa.booking_id = id
  }
  const today = date(0)
  const sgna = pass({ code: 'SGNA42', player_id: 'demo-v1', home_club_id: 'demo-club-sigona', host_club_id: homeId, play_date: today, status: 'approved', fee_kes: 2000 })
  visitorBooking('demo-tt-recip-sgna', today, '10:10:00', 'demo-v1', sgna)
  const used = pass({ code: 'USED42', player_id: 'demo-v2', home_club_id: 'demo-club-sigona', host_club_id: homeId, play_date: today, status: 'used' })
  visitorBooking('demo-tt-recip-used', today, '06:50:00', 'demo-v2', used)
  visit(used, 6, 41)
  const tomorrow = pass({ code: 'MTG9WK', player_id: 'demo-v5', home_club_id: 'demo-club-muthaiga', host_club_id: homeId, play_date: date(1), status: 'approved' })
  visitorBooking('demo-tt-recip-mtg', date(1), '08:10:00', 'demo-v5', tomorrow)
  pass({ code: 'XPRD77', player_id: 'demo-v3', home_club_id: 'demo-club-sigona', host_club_id: homeId, play_date: date(-5), status: 'expired' })
  const lapsed = pass({ code: 'NGS3TB', player_id: 'demo-v4', home_club_id: 'demo-club-sigona', host_club_id: homeId, play_date: today, status: 'approved', fee_kes: 1200, holes: 9 })
  visitorBooking('demo-tt-recip-ngs', today, '12:40:00', 'demo-v4', lapsed)
  pass({ code: 'WRG8CL', player_id: memberIds[3], home_club_id: homeId, host_club_id: 'demo-club-sigona', play_date: today, status: 'approved' })

  // Karen members' passes for the coming days: one waits for the office.
  const kevin = memberIds[5]
  pass({ id: 'demo-pass-request', code: 'MTH7RQ', player_id: kevin, home_club_id: homeId, host_club_id: 'demo-club-muthaiga', play_date: date(3), status: 'requested', created_at: iso(0, 7, 52) })
  pass({ player_id: memberIds[1], home_club_id: homeId, host_club_id: 'demo-club-sigona', play_date: date(2), status: 'approved', created_at: iso(-1, 18, 30) })
  pass({ player_id: memberIds[9], home_club_id: homeId, host_club_id: 'demo-club-muthaiga', play_date: date(5), status: 'approved', decided_by: adminId, decided_at: iso(-1, 9, 15), created_at: iso(-2, 21, 0) })
  pass({ player_id: memberIds[14], home_club_id: homeId, host_club_id: 'demo-club-muthaiga', play_date: date(1), status: 'declined', decided_by: adminId, decided_at: iso(-2, 10, 5), created_at: iso(-3, 17, 0) })

  db.reciprocal_passes = passes
  db.reciprocal_visits = visits

  const kevinName = db.User.find(u => u.id === kevin)?.name ?? 'A member'
  db.admin_notifications.unshift(
    { id: 'demo-note-recip-1', club_id: homeId, title: 'Reciprocal pass request', message: `${kevinName} asked for a pass at Muthaiga Golf Club on ${date(3)}.`, is_read: false, link: '/reciprocal?tab=requests', created_at: iso(0, 7, 52) },
    { id: 'demo-note-recip-2', club_id: homeId, title: 'Limuru Country Club proposed reciprocal play', message: 'Review their terms and accept or decline on the Reciprocal page.', is_read: false, link: '/reciprocal?tab=partners', created_at: iso(-2, 15, 40) },
  )
}

// ── The contract's functions, in memory ─────────────────────────────────────

type Result = { data: any; error: { message: string; code?: string } | null; count: number | null; status: number; statusText: string }
const ok = (data: any): Result => ({ data, error: null, count: null, status: 200, statusText: 'OK' })
const fail = (message: string): Result => ({ data: null, error: { message, code: 'P0001' }, count: null, status: 400, statusText: 'Bad Request' })

const RECIPROCAL_RPCS = new Set([
  'propose_reciprocal_agreement',
  'respond_reciprocal_agreement',
  'set_reciprocal_agreement_status',
  'upsert_reciprocal_terms',
  'set_reciprocal_home_approval',
  'decide_reciprocal_pass',
  'preview_reciprocal_pass',
  'check_in_reciprocal',
  'reciprocal_report',
])

export const isReciprocalRpc = (name: string) => RECIPROCAL_RPCS.has(name)

/** The current period's first day, as the visit cap counts it. */
function periodStart(period: string, today: Date) {
  return period === 'year' ? new Date(today.getFullYear(), 0, 1) : new Date(today.getFullYear(), today.getMonth(), 1)
}

export function reciprocalRpc(db: DemoDb, name: string, args: Record<string, any>, ctx: { clubId: string; adminId: string; now?: Date }): Result {
  const now = ctx.now ?? new Date()
  const today = ymd(now)
  const me = ctx.clubId
  const agreements = db.reciprocal_agreements ?? []
  const allTerms = db.reciprocal_terms ?? []
  const passes = db.reciprocal_passes ?? []
  const visits = db.reciprocal_visits ?? []
  const isParty = (a: Row) => a.club_a === me || a.club_b === me
  const stamp = () => now.toISOString()

  const preview = (raw: string) => {
    const key = String(raw ?? '').trim()
    const p = passes.find(x => x.code === key.toUpperCase() || x.token === key)
    if (!p) return null
    const user = db.User.find(u => u.id === p.player_id)
    const membership = db.player_club_memberships.find(m => m.player_id === p.player_id && m.club_id === p.home_club_id)
    const goodStanding = !!membership && membership.status === 'active' && (membership.renewal_date == null || membership.renewal_date >= today)
    const t = allTerms.find(x => x.id === p.terms_id)
    const since = ymd(periodStart(t?.period ?? 'month', now))
    const used = visits.filter(v => v.player_id === p.player_id && v.host_club_id === p.host_club_id && v.played_on >= since).length
    let problem: string | null = null
    if (p.host_club_id !== me) problem = 'wrong_club'
    else if (p.status === 'used') problem = 'already_used'
    else if (p.status === 'expired') problem = 'expired'
    else if (p.status === 'revoked') problem = 'revoked'
    else if (p.status !== 'approved') problem = 'not_approved'
    else if (p.play_date !== today) problem = p.play_date < today ? 'expired' : 'wrong_date'
    else if (!goodStanding) problem = 'not_good_standing'
    return {
      pass_id: p.id,
      player_name: user?.name ?? null,
      player_photo_url: user?.profileImage ?? null,
      home_club_name: db.clubs.find(c => c.id === p.home_club_id)?.name ?? null,
      good_standing: goodStanding,
      membership_type: membership?.membership_type ?? null,
      handicap_index: p.handicap_index,
      handicap_as_of: p.handicap_as_of,
      play_date: p.play_date,
      holes: p.holes,
      fee_kes: p.fee_kes,
      visits_used: used,
      visits_cap: t?.visits_per_period ?? null,
      status: p.status,
      problem,
    }
  }

  switch (name) {
    case 'propose_reciprocal_agreement': {
      const partner = String(args.p_partner)
      if (partner === me) return fail('cannot_partner_self')
      const club = db.clubs.find(c => c.id === partner)
      if (!club) return fail('club_not_found')
      const [a, b] = [me, partner].sort()
      const existing = agreements.find(x => x.club_a === a && x.club_b === b)
      if (existing && existing.status !== 'ended') return fail('agreement_exists')
      const course = (id: string | null) => db.Course.find(c => c.id === id)
      const mine = course(db.clubs.find(c => c.id === me)?.course_id)
      const theirs = course(club.course_id)
      const distance = mine?.latitude != null && theirs?.latitude != null ? km({ lat: mine.latitude, lon: mine.longitude }, { lat: theirs.latitude, lon: theirs.longitude }) : null
      const row: Row = existing ?? { id: `demo-agr-${Date.now()}`, club_a: a, club_b: b, created_at: stamp() }
      Object.assign(row, {
        status: 'proposed', proposed_by_club: me, proposed_by: ctx.adminId, accepted_by: null, accepted_at: null,
        starts_on: null, ends_on: null, distance_km: distance, updated_at: stamp(),
      })
      if (!existing) {
        agreements.push(row)
        db.reciprocal_agreements = agreements
        for (const host of [a, b]) allTerms.push(terms(`demo-terms-${row.id}-${host}`, row.id, host))
        db.reciprocal_terms = allTerms
      }
      return ok(row)
    }
    case 'respond_reciprocal_agreement': {
      const a = agreements.find(x => x.id === args.p_agreement)
      if (!a || !isParty(a)) return fail('not_found')
      if (a.status !== 'proposed') return fail('not_proposed')
      if (a.proposed_by_club === me) return fail('proposer_cannot_respond')
      Object.assign(a, args.p_accept
        ? { status: 'active', starts_on: today, accepted_by: ctx.adminId, accepted_at: stamp(), updated_at: stamp() }
        : { status: 'ended', ends_on: today, updated_at: stamp() })
      return ok(null)
    }
    case 'set_reciprocal_agreement_status': {
      const a = agreements.find(x => x.id === args.p_agreement)
      const to = String(args.p_status)
      if (!a || !isParty(a)) return fail('not_found')
      if (!['paused', 'active', 'ended'].includes(to)) return fail('bad_status')
      if (to === 'active' && a.status !== 'paused') return fail('only_paused_can_resume')
      if (to === 'paused' && a.status !== 'active') return fail('only_active_can_pause')
      if (a.status === 'ended') return fail('already_ended')
      Object.assign(a, { status: to, updated_at: stamp(), ...(to === 'ended' ? { ends_on: today } : {}) })
      return ok(null)
    }
    case 'upsert_reciprocal_terms': {
      const a = agreements.find(x => x.id === args.p_agreement)
      if (!a || !isParty(a)) return fail('not_found')
      const row = allTerms.find(t => t.agreement_id === a.id && t.host_club_id === me)
      if (!row) return fail('not_found')
      const { home_approval: _ignored, ...fields } = args.p_terms ?? {}
      void _ignored
      Object.assign(row, fields, { updated_at: stamp() })
      return ok(row)
    }
    case 'set_reciprocal_home_approval': {
      const row = allTerms.find(t => t.id === args.p_terms)
      const a = row && agreements.find(x => x.id === row.agreement_id)
      if (!row || !a || !isParty(a) || row.host_club_id === me) return fail('not_home_club')
      if (!['auto', 'manual'].includes(args.p_mode)) return fail('bad_mode')
      Object.assign(row, { home_approval: args.p_mode, updated_at: stamp() })
      return ok(row)
    }
    case 'decide_reciprocal_pass': {
      const p = passes.find(x => x.id === args.p_pass)
      if (!p || p.home_club_id !== me) return fail('not_home_club')
      if (p.status !== 'requested') return fail('not_requested')
      Object.assign(p, { status: args.p_approve ? 'approved' : 'declined', decided_by: ctx.adminId, decided_at: stamp() })
      return ok(p)
    }
    case 'preview_reciprocal_pass':
      return ok(preview(args.p_token_or_code))
    case 'check_in_reciprocal': {
      const p = passes.find(x => x.id === args.p_pass)
      if (!p) return fail('not_found')
      const pv = preview(p.code)!
      if (pv.problem) return fail(pv.problem)
      const v: Row = {
        id: `demo-visit-${p.id}`, pass_id: p.id, player_id: p.player_id, home_club_id: p.home_club_id, host_club_id: me,
        played_on: today, checked_in_by: ctx.adminId, rate_kes: p.fee_kes, payment: 'at_shop', payment_reference: null, created_at: stamp(),
      }
      visits.push(v)
      db.reciprocal_visits = visits
      p.status = 'used'
      return ok(v)
    }
    case 'reciprocal_report': {
      const from = String(args.p_from)
      const to = String(args.p_to)
      const inRange = visits.filter(v => v.played_on >= from && v.played_on <= to)
      const partners = new Set<string>()
      for (const a of agreements) if (isParty(a) && a.status !== 'proposed') partners.add(a.club_a === me ? a.club_b : a.club_a)
      for (const v of inRange) {
        if (v.host_club_id === me) partners.add(v.home_club_id)
        if (v.home_club_id === me) partners.add(v.host_club_id)
      }
      const rows = [...partners].map(partner => {
        const vin = inRange.filter(v => v.host_club_id === me && v.home_club_id === partner)
        const vout = inRange.filter(v => v.home_club_id === me && v.host_club_id === partner)
        return {
          partner_club_id: partner,
          partner_name: db.clubs.find(c => c.id === partner)?.name ?? 'Unknown club',
          visits_in: vin.length,
          visits_out: vout.length,
          fees_in_kes: vin.reduce((s, v) => s + (v.rate_kes ?? 0), 0),
          balance: vin.length - vout.length,
        }
      })
      return ok(rows.sort((a, b) => a.partner_name.localeCompare(b.partner_name)))
    }
  }
  return ok(null)
}
