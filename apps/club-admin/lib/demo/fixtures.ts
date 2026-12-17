/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Made-up Karen Country Club data for demo mode (see ./mode.ts).
 *
 * It tells the same story as the golfer app's demo build
 * (scorecaddie-app/lib/core/demo/demo_club.dart): the same club, members,
 * news, competitions, menu, coaches and caddies, so the dashboard and app
 * screenshots on the website agree. Dates are relative to today, the way the
 * app's are. Every person here is invented; every email ends in .example.
 */

import { addReciprocalDemo } from './reciprocal'

export type Row = Record<string, any>
export type DemoDb = Record<string, Row[]>

export const DEMO_CLUB = {
  id: '0de30c1b-4a2e-4c7d-9b1e-5c1ab0000001',
  name: 'Karen Country Club',
  location: 'Karen, Nairobi',
  course_id: 'demo-course-karen',
}

export const DEMO_ADMIN = {
  id: 'demo-admin',
  name: 'Club Office',
  email: 'manager@karencc.example',
}

/** How embedded selects join, keyed "fromTable.embeddedTable". */
export const RELATIONS: Record<string, { local: string; foreign: string; many: boolean }> = {
  'club_admins.clubs': { local: 'club_id', foreign: 'id', many: false },
  'caddie_attendance.caddies': { local: 'caddie_id', foreign: 'id', many: false },
  'casual_tee_time_bookings.casual_tee_time_players': { local: 'id', foreign: 'booking_id', many: true },
  'casual_tee_time_players.User': { local: 'user_id', foreign: 'id', many: false },
  'User.player_club_memberships': { local: 'id', foreign: 'player_id', many: true },
  'player_club_memberships.User': { local: 'player_id', foreign: 'id', many: false },
  'competition_entries.User': { local: 'player_id', foreign: 'id', many: false },
  'club_restaurant_reservations.club_restaurant_tables': { local: 'table_id', foreign: 'id', many: false },
  'club_restaurant_tables.club_restaurant_locations': { local: 'location_id', foreign: 'id', many: false },
  'clubs.Course': { local: 'course_id', foreign: 'id', many: false },
}

// ── People ──────────────────────────────────────────────────────────────────

/** The app's 20 demo members: name, handicap index. Ids match the app's. */
const PEOPLE: [string, number][] = [
  ['Kevin Kiprop', 16.2],
  ['Achieng Otieno', 12.4],
  ['Brian Mwangi', 22.1],
  ['Wanjiru Kamau', 23.0],
  ['Faith Wanjiku', 17.3],
  ['Kevin Ochieng', 9.8],
  ['Grace Njeri', 14.5],
  ['Samuel Kariuki', 6.2],
  ['Mercy Atieno', 28.0],
  ['Peter Mutua', 11.1],
  ['Joyce Chebet', 19.4],
  ['James Odhiambo', 4.3],
  ['Esther Wambui', 25.6],
  ['David Kipchoge', 13.0],
  ['Lucy Nyambura', 20.7],
  ['Michael Omondi', 8.5],
  ['Ann Muthoni', 31.2],
  ['Joseph Kimani', 15.9],
  ['Caroline Akinyi', 18.2],
  ['Paul Njoroge', 2.1],
]
const pid = (i: number) => `demo-m${i + 1}`

/** The app's demo player ("you" in the app's screenshots). */
const ME = { id: 'demo-me', name: 'Njeri Wambugu', hi: 12.8 }

/** Golfers asking to join, waiting for the office to approve them. */
const PENDING: [string, string, number][] = [
  ['demo-m21', 'Daniel Mbugua', 18.4],
  ['demo-m22', 'Irene Chepkoech', 26.0],
]

/** Members on the club's own list who haven't joined in the app yet. */
const ROSTER_ONLY: [string, number][] = [
  ['Stephen Gachanja', 10.6],
  ['Lilian Wairimu', 21.9],
  ['Robert Kamande', 7.4],
  ['Nancy Adhiambo', 24.3],
  ['Thomas Mugo', 14.8],
  ['Beatrice Nekesa', 29.5],
]

/** Golfers from other clubs, as on the app's Kenya leaderboard. */
const AWAY: [string, string, number, string][] = [
  ['demo-k1', 'Tom Wekesa', 1.4, 'demo-club-muthaiga'],
  ['demo-k2', 'Sharon Moraa', 7.9, 'demo-club-royal-nairobi'],
  ['demo-k3', 'Victor Langat', 3.6, 'demo-club-vipingo'],
]

const COACHES: [string, string][] = [
  ['Amani Odhiambo', 'amani.odhiambo@example.com'],
  ['Ruth Mutua', 'ruth.mutua@example.com'],
]

/** Caddies: the app's four, then the rest of the caddie house. Years on the bag. */
const CADDIES: [string, number][] = [
  ['Peter Ochieng', 10],
  ['David Kiplagat', 10],
  ['Joseph Kamau', 5],
  ['Mercy Atieno', 0],
  ['Daniel Kibet', 8],
  ['Stephen Otieno', 3],
  ['Moses Wafula', 12],
  ['Charles Njuguna', 6],
  ['Francis Mutiso', 1],
  ['George Onyango', 9],
  ['Isaac Cheruiyot', 4],
  ['Martin Gitau', 2],
  ['Patrick Wekesa', 7],
  ['Simon Kiprono', 11],
  ['Dennis Omollo', 0],
  ['Esther Nduku', 5],
  ['Rose Achieng', 3],
  ['Benson Maina', 15],
  ['Alex Kiptoo', 1],
  ['Felix Ouma', 6],
  ['Hillary Koech', 9],
  ['Victor Odera', 2],
  ['Lydia Chepngetich', 4],
  ['John Waweru', 13],
]

const email = (name: string) => `${name.toLowerCase().replace(/[^a-z ]/g, '').replace(/ /g, '.')}@example.com`

// ── Helpers ─────────────────────────────────────────────────────────────────

/** A small seeded random, so the made-up week looks the same every run. */
function rng(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const pad = (n: number) => String(n).padStart(2, '0')
const ymd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

// ── The database ────────────────────────────────────────────────────────────

export function buildDemoDb(now: Date = new Date()): DemoDb {
  const at = (days: number, h = 0, m = 0) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + days, h, m)
  const iso = (days: number, h = 0, m = 0) => at(days, h, m).toISOString()
  const date = (days: number) => ymd(at(days))
  const today = date(0)
  const clubId = DEMO_CLUB.id
  const courseId = DEMO_CLUB.course_id

  // ── Club and admin ──
  const clubs = [{
    id: clubId,
    name: DEMO_CLUB.name,
    location: DEMO_CLUB.location,
    region: 'Nairobi',
    contact_name: DEMO_ADMIN.name,
    contact_phone: '+254 700 000 000',
    course_id: courseId,
    brand_color: '#2e7d32',
    mascot: 'lion',
    caddies_about: `Caddies at ${DEMO_CLUB.name} carry your bag, clean your clubs, read greens and keep you on pace. Book through the caddie master or call your caddie.`,
    created_at: '2025-01-06T08:00:00.000Z',
  }]
  const club_admins = [{ id: 'demo-admin-row', user_id: DEMO_ADMIN.id, club_id: clubId, name: DEMO_ADMIN.name, email: DEMO_ADMIN.email, is_active: true }]

  // ── Users and memberships ──
  const User: Row[] = [
    { id: DEMO_ADMIN.id, name: DEMO_ADMIN.name, email: DEMO_ADMIN.email, role: 'club_admin', handicapIndex: null },
    ...PEOPLE.map(([name, hi], i) => ({ id: pid(i), name, email: email(name), role: 'player', handicapIndex: hi })),
    { id: ME.id, name: ME.name, email: email(ME.name), role: 'player', handicapIndex: ME.hi },
    ...PENDING.map(([id, name, hi]) => ({ id, name, email: email(name), role: 'player', handicapIndex: hi })),
    ...AWAY.map(([id, name, hi]) => ({ id, name, email: email(name), role: 'player', handicapIndex: hi })),
  ]
  const player_club_memberships: Row[] = [
    ...PEOPLE.map((_, i) => ({ id: `demo-pcm-${i + 1}`, player_id: pid(i), club_id: clubId, status: 'active', joined_at: iso(-40 - i * 23, 9, 15) })),
    { id: 'demo-pcm-me', player_id: ME.id, club_id: clubId, status: 'active', joined_at: '2024-03-04T09:00:00.000Z' },
    ...PENDING.map(([id], i) => ({ id: `demo-pcm-p${i + 1}`, player_id: id, club_id: clubId, status: 'pending', joined_at: iso(-i - 1, 18, 5) })),
    ...AWAY.map(([id, , , club]) => ({ id: `demo-pcm-${id}`, player_id: id, club_id: club, status: 'active', joined_at: '2024-06-01T09:00:00.000Z' })),
  ]

  // The club's own member list, uploaded by the office.
  const rosterPlayers: [string, number][] = [...PEOPLE, [ME.name, ME.hi], ...ROSTER_ONLY]
  const club_member_roster: Row[] = [
    ...rosterPlayers.map(([name, hi], i) => ({
      id: `demo-roster-${i + 1}`,
      club_id: clubId,
      email: email(name),
      full_name: name,
      membership_number: name === ME.name ? 'KCC 2417' : `KCC ${2101 + i * 17}`,
      handicap_index: hi,
      role: 'player',
      status: 'active',
      uploaded_at: iso(i <= PEOPLE.length ? -120 : -9, 10, 30),
    })),
    ...COACHES.map(([name, mail], i) => ({
      id: `demo-roster-c${i + 1}`,
      club_id: clubId,
      email: mail,
      full_name: name,
      membership_number: null,
      handicap_index: 0,
      role: 'coach',
      status: 'active',
      uploaded_at: iso(-60 + i * 12, 11, 0),
    })),
  ]

  // ── News (same posts as the app) ──
  const posts: [string, string, string, number, string][] = [
    ['Holes 10 to 12 are closed until Friday', 'We’re hollow-tining the greens. The back nine plays as a six-hole loop from the 13th tee. Thank you for your patience while the greens recover.', 'announcement', -2 / 24, 'Club office'],
    ['January tee times are open. Book up to 14 days ahead.', 'Tee times for January are now open in the app. Members can book up to 14 days ahead and guests up to 7.', 'announcement', -2 - 3 / 24, 'Club office'],
    ['Back nine greens get hollow-tined from 4 January', 'The work takes about a week. Expect temporary greens on 13 and 17 while the cores settle.', 'news', -4, 'Greenkeeping'],
    ['The junior clinic is back every Saturday at 9', 'Ages 8 to 16, with clubs provided. Sign up at the pro shop or ask any of our coaches.', 'news', -6, 'Juniors'],
    ['Christmas lunch on the terrace, 25 December', 'Three courses from 12:30, with a children’s menu. Book a table from the Restaurant tile.', 'news', -9, 'Restaurant'],
    ['November Medal: Kevin Kiprop wins on net 68', 'Thanks to everyone who played. Achieng Otieno was second on 69 and Brian Mwangi third on 70. Full results are in the app.', 'result', -17, 'Competitions'],
    ['New tee boxes on the 7th', 'The 7th now plays from a new back tee, adding 22 metres. The card has been updated.', 'news', -23, 'Greenkeeping'],
  ]
  const club_posts = posts.map(([title, content, post_type, days, author_name], i) => ({
    id: `demo-post-${i + 1}`,
    club_id: clubId,
    author_id: DEMO_ADMIN.id,
    author_name,
    title,
    content,
    post_type,
    created_at: new Date(now.getTime() + days * 86_400_000).toISOString(),
  }))

  // ── Competitions (same events as the app) ──
  const comp = (id: string, name: string, status: string, start: Date, extra: Row = {}) => ({
    id,
    club_id: clubId,
    name,
    description: null,
    competition_type: 'strokeplay',
    status,
    start_date: start.toISOString(),
    end_date: null,
    entry_deadline: null,
    entry_fee: 0,
    currency: 'KES',
    is_template: false,
    poster_url: null,
    rules_config: { handicap_allowance_pct: 95, max_handicap: 36, min_handicap: null, tiebreaker: 'countback' },
    created_at: new Date(start.getTime() - 21 * 86_400_000).toISOString(),
    ...extra,
  })
  const lastSunday = -(now.getDay() || 7) - 21
  const medalStart = at(3, 7, 30)
  const novemberStart = at(-18, 7, 30)
  const competitions = [
    comp('demo-comp-medal', 'Monthly Medal', 'open_for_entry', medalStart, {
      description: 'The December Monthly Medal over 18 holes, off handicap. Off the 1st tee from 07:30.',
      entry_deadline: iso(2, 18, 0),
      entry_fee: 1500,
    }),
    comp('demo-comp-captain', 'Captain’s Prize', 'upcoming', at(24, 7, 0), {
      competition_type: 'stableford',
      description: 'The Captain’s Prize: 18 holes Stableford, followed by prize giving on the terrace.',
      entry_fee: 3000,
    }),
    comp('demo-comp-november', 'November Medal', 'completed', novemberStart, { entry_fee: 1500 }),
    comp('demo-comp-sunday', 'Sunday Stableford', 'completed', at(lastSunday, 8, 0), { competition_type: 'stableford', entry_fee: 500 }),
    comp('demo-tpl-medal', 'Monthly Medal', 'upcoming', at(-200, 7, 30), {
      is_template: true,
      description: 'Monthly Medal over 18 holes, off handicap.',
      entry_fee: 1500,
    }),
    comp('demo-tpl-ladies', 'Ladies’ Section Stableford', 'upcoming', at(-190, 8, 0), {
      is_template: true,
      competition_type: 'stableford',
      description: 'Ladies’ section monthly Stableford, 18 holes.',
      entry_fee: 1000,
    }),
  ]

  // Medal: everyone in the app's start sheet; finished events: who played.
  const hiOf = (id: string) => User.find(u => u.id === id)?.handicapIndex ?? null
  const nameOf = (id: string) => User.find(u => u.id === id)?.name ?? null
  const medalGroups = [[0, 1, 2, 5], [3, 4, 6, 7], [8, 9, 10], [11, 12, 13], [14, 15], [16, 17], [18, 19]]
  const medalPlayers = medalGroups.flat()
  const unpaid = new Set([8, 12, 16, 18])
  const competition_entries: Row[] = [
    ...medalPlayers.map((p, k) => ({
      id: `demo-entry-medal-${pid(p)}`,
      competition_id: 'demo-comp-medal',
      player_id: pid(p),
      entry_status: k === medalPlayers.length - 1 ? 'pending' : 'confirmed',
      payment_status: unpaid.has(p) ? 'unpaid' : 'paid',
      playing_handicap: Math.round(PEOPLE[p][1] * 0.95),
      preferred_time_window: k % 3 === 0 ? 'morning' : k % 3 === 1 ? 'midday' : 'morning',
      created_at: iso(-14 + (k % 12), 8 + (k % 10), (k * 7) % 60),
    })),
    ...[0, 1, 2, 3, 4, 6, 9].map(p => ({
      id: `demo-entry-nov-${pid(p)}`,
      competition_id: 'demo-comp-november',
      player_id: pid(p),
      entry_status: 'confirmed',
      payment_status: 'paid',
      playing_handicap: Math.round(PEOPLE[p][1]),
      created_at: iso(-30, 9, p),
    })),
    {
      id: 'demo-entry-nov-me',
      competition_id: 'demo-comp-november',
      player_id: ME.id,
      entry_status: 'confirmed',
      payment_status: 'paid',
      playing_handicap: 13,
      created_at: iso(-29, 12, 0),
    },
  ]

  const competition_starting_sheet: Row[] = []
  const sheet = (cid: string, start: Date, groups: (string | null)[][]) =>
    groups.forEach((g, gi) =>
      g.forEach((player, s) => {
        if (!player) return
        competition_starting_sheet.push({
          id: `demo-ss-${cid}-${gi + 1}-${s + 1}`,
          competition_id: cid,
          entry_id: `demo-entry-${cid === 'demo-comp-medal' ? 'medal' : 'nov'}-${player === ME.id ? 'me' : player}`,
          round_number: 1,
          tee_time: new Date(start.getTime() + gi * 9 * 60_000).toISOString(),
          tee_number: 1,
          group_number: gi + 1,
          player_id: player,
          full_name: nameOf(player),
          handicap_index: hiOf(player),
          playing_handicap: Math.round((hiOf(player) ?? 0) * 0.95),
        })
      }),
    )
  sheet('demo-comp-medal', medalStart, medalGroups.map(g => g.map(pid)))
  sheet('demo-comp-november', novemberStart, [[0, 1, 2, 3].map(pid), [pid(4), pid(6), pid(9), ME.id]])

  // November Medal result, as in the app: Kevin wins on net 68.
  const novRows: [string, number, number, number][] = [
    [pid(0), 84, 16, 68], [pid(1), 81, 12, 69], [pid(2), 92, 22, 70], [pid(3), 94, 23, 71],
    [pid(4), 88, 17, 71], [pid(6), 86, 14, 72], [pid(9), 84, 11, 73], [ME.id, 87, 13, 74],
  ]
  const competition_leaderboard = novRows.map(([player, gross, ph, net], i) => ({
    competition_id: 'demo-comp-november',
    position: i + 1,
    player_id: player,
    full_name: nameOf(player),
    handicap_index: hiOf(player),
    playing_handicap: ph,
    gross_score: gross,
    net_score: net,
    stableford_points: null,
    result_status: 'final',
  }))

  // ── Course, tees and the tee sheet ──
  const Course = [{ id: courseId, name: DEMO_CLUB.name, holesCount: 18, dataVerified: true, dataSource: 'club' }]
  const Tee = [
    { id: 'demo-tee-white', courseId, name: 'White', gender: 'male', courseRating: 72.4, slopeRating: 132, par: 72 },
    { id: 'demo-tee-yellow', courseId, name: 'Yellow', gender: 'male', courseRating: 70.6, slopeRating: 127, par: 72 },
    { id: 'demo-tee-red', courseId, name: 'Red', gender: 'female', courseRating: 73.5, slopeRating: 128, par: 73 },
  ]
  const pars = [4, 4, 3, 5, 4, 4, 3, 4, 5, 4, 3, 4, 5, 4, 4, 3, 5, 4]
  const strokeIndex = [7, 11, 17, 1, 9, 5, 15, 13, 3, 8, 16, 12, 2, 10, 6, 18, 4, 14]
  const CourseHole = pars.map((par, i) => ({
    id: `demo-hole-${i + 1}`,
    courseId,
    teeId: 'demo-tee-white',
    holeNumber: i + 1,
    par,
    handicapIndex: strokeIndex[i],
    nineHoleIndex: Math.ceil(strokeIndex[i] / 2),
    distance: par === 3 ? 150 + i * 3 : par === 4 ? 340 + i * 5 : 470 + i * 4,
  }))
  const course_tee_time_settings = [{
    course_id: courseId,
    tee_interval_minutes: 10,
    first_tee_time: '06:30:00',
    last_tee_time: '16:00:00',
    max_players_per_slot: 4,
    advance_booking_days: 14,
    handicap_tee_id: 'demo-tee-white',
    handicap_allowance: 95,
  }]

  const casual_tee_time_bookings: Row[] = []
  const casual_tee_time_players: Row[] = []
  const book = (day: string, time: string, players: (string | { guest: string })[]) => {
    const id = `demo-tt-${day}-${time.slice(0, 5)}`
    const owner = players.find((p): p is string => typeof p === 'string') ?? ME.id
    casual_tee_time_bookings.push({ id, course_id: courseId, booking_date: day, tee_time: time, status: 'CONFIRMED', user_id: owner, created_at: iso(-3, 19, 0) })
    players.forEach((p, i) => casual_tee_time_players.push({
      id: `${id}-p${i + 1}`,
      booking_id: id,
      user_id: typeof p === 'string' ? p : null,
      custom_name: typeof p === 'string' ? null : p.guest,
    }))
  }

  // Saturday: the app's player is off at 07:40 with Brian (the app's "My tee times").
  const toSaturday = (6 - now.getDay() + 7) % 7 || 7
  const sat = date(toSaturday)
  const satSheet: [string, (string | { guest: string })[]][] = [
    ['06:30:00', [pid(19), pid(11), pid(7), pid(15)]],
    ['06:40:00', [pid(5), pid(9), pid(13), 'demo-k1']],
    ['06:50:00', [pid(1), pid(6), pid(4)]],
    ['07:00:00', [pid(17), pid(18), pid(14), { guest: 'Mark Davies' }]],
    ['07:10:00', [pid(0), pid(3), pid(10)]],
    ['07:20:00', ['demo-k2', 'demo-k3']],
    ['07:30:00', [pid(12), pid(16), pid(8)]],
    ['07:40:00', [ME.id, pid(2)]],
    ['08:00:00', [{ guest: 'Sarah Kiprotich' }, { guest: 'James Hall' }]],
    ['08:30:00', ['demo-m21']],
  ]
  for (const [time, players] of satSheet) book(sat, time, players)

  // Other days: a few groups in the morning, a couple after lunch.
  const pool = [...PEOPLE.map((_, i) => pid(i)), ME.id]
  for (let d = -1; d <= 13; d++) {
    const day = date(d)
    if (day === sat) continue
    const r = rng(1000 + d)
    const shuffled = [...pool].sort(() => r() - 0.5)
    const weekend = at(d).getDay() === 0 || at(d).getDay() === 6
    const groups = d > 7 ? 2 : weekend ? 7 : 5
    const times = ['06:30', '06:40', '06:50', '07:00', '07:10', '07:30', '07:50', '08:20', '09:00', '12:20', '13:10', '14:00']
    const chosen = [...times].sort(() => r() - 0.5).slice(0, groups).sort()
    let k = 0
    for (const t of chosen) {
      const size = 2 + Math.floor(r() * 3)
      const players: (string | { guest: string })[] = shuffled.slice(k, k + size)
      k += size
      if (players.length === 0) break
      if (r() < 0.15) players.push({ guest: 'Guest of ' + nameOf(players[0] as string) })
      book(day, `${t}:00`, players.slice(0, 4))
    }
  }
  // The Monthly Medal has the 1st tee on Sunday morning.
  const course_blocks = [{ id: 'demo-block-medal', course_id: courseId, block_date: date(3), start_time: '07:30:00', end_time: '08:40:00', reason: 'Monthly Medal' }]

  // ── Restaurant (same areas, tables and menu as the app) ──
  const club_restaurant_locations = [
    { id: 'demo-loc-terrace', club_id: clubId, name: 'Terrace', is_bookable: true, sort_order: 1 },
    { id: 'demo-loc-dining', club_id: clubId, name: 'Dining room', is_bookable: true, sort_order: 2 },
    { id: 'demo-loc-bar', club_id: clubId, name: 'Members’ bar', is_bookable: false, sort_order: 3 },
  ]
  const club_restaurant_tables: Row[] = []
  for (const loc of ['demo-loc-terrace', 'demo-loc-dining']) {
    const terrace = loc === 'demo-loc-terrace'
    for (let i = 1; i <= (terrace ? 8 : 10); i++) {
      club_restaurant_tables.push({
        id: `${loc}-t${i}`,
        location_id: loc,
        table_number: `${terrace ? 'T' : 'D'}${i}`,
        shape: i % 2 === 0 ? 'round' : 'rectangular',
        seat_count: i % 3 === 0 ? 6 : i % 2 === 0 ? 4 : 2,
        is_active: true,
      })
    }
  }
  const menuItems: [string, string, string, number, boolean][] = [
    ['Samosa trio', 'Beef, chicken and vegetable, with tamarind chutney.', 'starter', 650, false],
    ['Tilapia fillet', 'Pan-fried Lake Victoria tilapia, ugali and sukuma wiki.', 'main', 1650, false],
    ['Nyama choma platter', 'Grilled goat ribs, kachumbari and roast potatoes. Serves two.', 'special', 2800, true],
    ['Club burger', 'Beef patty, cheddar, onion jam and hand-cut chips.', 'main', 1450, false],
    ['Chicken curry', 'Coconut chicken curry with pilau or chapati.', 'main', 1350, false],
    ['Beef stew', 'Slow-cooked, with ugali and sukuma wiki.', 'main', 1150, false],
    ['Passion fruit cheesecake', 'Baked cheesecake with a passion fruit glaze.', 'dessert', 700, true],
    ['Dawa', 'Vodka, lime, honey and crushed ice.', 'drink', 600, false],
    ['Fresh mango juice', 'Pressed to order.', 'drink', 350, false],
  ]
  const club_menu_items = menuItems.map(([name, description, category, price, isNew], i) => ({
    id: `demo-menu-${i}`,
    club_id: clubId,
    name,
    description,
    category,
    price_kes: price,
    chef_name: category === 'special' ? 'Wanjiku' : null,
    photo_url: null,
    is_new: isNew,
    is_available: true,
    sort_order: i + 1,
    created_at: iso(isNew ? 0 : -40, 9, 0),
  }))
  const club_menu_documents = [
    { id: 'demo-menu-doc-1', club_id: clubId, name: 'Christmas lunch menu', pdf_path: 'demo/christmas-lunch.pdf', sort_order: 1 },
    { id: 'demo-menu-doc-2', club_id: clubId, name: 'Wine and drinks list', pdf_path: 'demo/drinks.pdf', sort_order: 2 },
  ]
  const reservations: [number, string, string, number, string, string | null][] = [
    [0, '13:00:00', 'demo-loc-terrace-t2', 4, pid(1), null],
    [0, '13:30:00', 'demo-loc-terrace-t5', 2, pid(6), 'By the rail if possible'],
    [0, '19:00:00', 'demo-loc-dining-t2', 4, pid(9), null],
    [0, '19:30:00', 'demo-loc-dining-t5', 2, pid(13), 'Anniversary dinner'],
    [1, '12:30:00', 'demo-loc-terrace-t4', 4, pid(17), null],
    [toSaturday, '12:30:00', 'demo-loc-terrace-t6', 6, ME.id, 'After the 07:40 round'],
    [toSaturday, '13:00:00', 'demo-loc-terrace-t3', 6, pid(0), null],
    [toSaturday, '19:00:00', 'demo-loc-dining-t9', 6, pid(5), null],
    [3, '13:00:00', 'demo-loc-terrace-t8', 4, pid(1), 'Medal lunch'],
    [8, '12:30:00', 'demo-loc-terrace-t1', 2, pid(4), 'Christmas lunch'],
    [8, '12:30:00', 'demo-loc-terrace-t3', 6, pid(14), 'Christmas lunch, high chair please'],
    [8, '13:00:00', 'demo-loc-dining-t6', 6, pid(18), 'Christmas lunch'],
    [8, '13:00:00', 'demo-loc-dining-t4', 4, pid(10), 'Christmas lunch, one vegetarian'],
  ]
  const club_restaurant_reservations = reservations.map(([d, time, table, size, player, notes], i) => ({
    id: `demo-res-${i + 1}`,
    club_id: clubId,
    player_id: player,
    table_id: table,
    reservation_date: date(d),
    reservation_time: time,
    party_size: size,
    status: 'confirmed',
    notes,
    created_at: iso(d - 3, 10, i),
  }))

  // ── Caddies and their attendance ──
  const level = (years: number) => (years >= 8 ? 'expert' : years >= 3 ? 'intermediate' : 'beginner')
  // Paid-up batches: most renewed on the same day; a few run out this week; three have lapsed.
  const paidUntil = (i: number) => (i % 8 === 3 ? -5 : i % 6 === 1 ? 3 : i % 5 === 2 ? 26 : 13)
  const caddies = CADDIES.map(([name, years], i) => ({
    id: `demo-caddie-${i + 1}`,
    club_id: clubId,
    name,
    phone: `+254 700 000 ${String(101 + i).padStart(3, '0')}`,
    id_number: null,
    experience_level: level(years),
    photo_url: null,
    is_active: true,
    is_marketplace_visible: paidUntil(i) > 0,
    paid_until: iso(paidUntil(i), 23, 59),
    is_present: false,
    created_at: iso(-300 + i * 5, 9, 0),
  }))
  const caddie_attendance: Row[] = []
  const r = rng(7)
  for (let d = -90; d <= 0; d++) {
    const day = at(d)
    const weekend = day.getDay() === 0 || day.getDay() === 6
    caddies.forEach((c, i) => {
      const roll = r()
      // Today is a busy day: most of the caddie house signed in this morning.
      const absent = d === 0 ? i % 8 === 7 : roll > (weekend ? 0.93 : 0.88)
      const present = d === 0 ? !absent && i % 11 !== 10 : roll < (weekend ? 0.85 : 0.66)
      if (!absent && !present) return
      const inH = 6 + Math.floor(r() * 2), inM = Math.floor(r() * 60)
      const outH = 13 + Math.floor(r() * 4), outM = Math.floor(r() * 60)
      // Today, most of the morning's caddies are still out on the course.
      const stillOut = d === 0 && present && i % 6 !== 5
      caddie_attendance.push({
        id: `demo-att-${ymd(day)}-${i + 1}`,
        club_id: clubId,
        caddie_id: c.id,
        date: ymd(day),
        time_in: absent ? null : new Date(day.getFullYear(), day.getMonth(), day.getDate(), inH, inM).toISOString(),
        time_out: absent || stillOut ? null : new Date(day.getFullYear(), day.getMonth(), day.getDate(), outH, outM).toISOString(),
        is_absent: absent,
      })
      if (stillOut) c.is_present = true
    })
  }
  // The caddies page reads "today" as the UTC date; between midnight and 03:00
  // in Nairobi that's yesterday, which is already in the list above.

  const caddie_payments = [
    { id: 'demo-pay-1', club_id: clubId, paystack_reference: 'demo_ref_1', amount_kes: 14 * 280, caddie_count: 14, caddie_ids: [], status: 'confirmed', paid_at: iso(-17, 10, 12) },
    { id: 'demo-pay-2', club_id: clubId, paystack_reference: 'demo_ref_2', amount_kes: 4 * 280, caddie_count: 4, caddie_ids: [], status: 'confirmed', paid_at: iso(-27, 9, 40) },
    { id: 'demo-pay-3', club_id: clubId, paystack_reference: 'demo_ref_3', amount_kes: 3 * 280, caddie_count: 3, caddie_ids: [], status: 'confirmed', paid_at: iso(-4, 15, 5) },
  ]

  const admin_notifications = [
    { id: 'demo-note-1', club_id: clubId, title: 'New member request', message: `${PENDING[0][1]} asked to join the club in the app.`, is_read: false, link: '/members', created_at: iso(-1, 18, 5) },
    { id: 'demo-note-2', club_id: clubId, title: 'Monthly Medal: 3 new entries', message: 'Entries close Saturday at 18:00. 20 entered so far.', is_read: false, link: '/competitions/demo-comp-medal', created_at: iso(0, 8, 40) },
    { id: 'demo-note-3', club_id: clubId, title: 'Table booked for Christmas lunch', message: 'Lucy Nyambura booked T3 on the terrace for 6.', is_read: true, link: '/restaurant', created_at: iso(-1, 11, 20) },
    { id: 'demo-note-4', club_id: clubId, title: 'Caddie subscriptions running out', message: 'Several caddies’ subscriptions end this week.', is_read: true, link: '/payments', created_at: iso(-2, 7, 0) },
  ]

  const db: DemoDb = {
    clubs,
    club_admins,
    User,
    player_club_memberships,
    club_member_roster,
    club_posts,
    competitions,
    competition_entries,
    competition_starting_sheet,
    competition_leaderboard,
    competition_results: [],
    starting_sheets: [],
    Course,
    Tee,
    CourseHole,
    course_tee_time_settings,
    casual_tee_time_bookings,
    casual_tee_time_players,
    course_blocks,
    club_restaurant_locations,
    club_restaurant_tables,
    club_menu_items,
    club_menu_documents,
    club_restaurant_reservations,
    caddies,
    caddie_attendance,
    caddie_payments,
    admin_notifications,
    Booking: [],
    Review: [],
    Round: [],
    HoleScore: [],
  }
  addReciprocalDemo(db, now, { id: clubId, course_id: courseId }, DEMO_ADMIN.id, PEOPLE.map((_, i) => pid(i)))
  return db
}

let cached: { day: string; db: DemoDb } | null = null

/** Today's demo database, built once per day and shared by every client. */
export function getDemoDb(): DemoDb {
  const day = ymd(new Date())
  if (!cached || cached.day !== day) cached = { day, db: buildDemoDb() }
  return cached.db
}
