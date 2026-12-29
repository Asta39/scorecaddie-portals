import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createDemoClient } from '../lib/demo/client'
import { buildDemoDb, DEMO_CLUB } from '../lib/demo/fixtures'
import { DEMO_PASS_CODE } from '../lib/demo/reciprocal'
import {
  kmBetween, lastMonths, parseMembershipType, parsePaidUntil, parsePassInput, reportCsv, totalsByPartner, inGoodStanding, describeWeekdays,
} from '../lib/reciprocal'

// The demo's own clock is the real one (the fake rpcs check "today"), so
// these tests build the database for today as well.
const client = () => createDemoClient(buildDemoDb())

// ── Helpers ────────────────────────────────────────────────────────────────

test('parsePassInput takes a code, a QR url or a bare token', () => {
  assert.equal(parsePassInput(' sgna42 '), 'SGNA42')
  assert.equal(parsePassInput('SGN-A42'), 'SGNA42')
  assert.equal(parsePassInput('scorecaddie://pass/abcdefghijklmnopqrstuvwxyz012345'), 'abcdefghijklmnopqrstuvwxyz012345')
  assert.equal(parsePassInput('abcdefghijklmnopqrstuvwxyz0123456789'), 'abcdefghijklmnopqrstuvwxyz0123456789')
  // O, 0, I and 1 are not in the code alphabet.
  assert.equal(parsePassInput('SGNO42'), null)
  assert.equal(parsePassInput('ABC'), null)
  assert.equal(parsePassInput(''), null)
})

test('parseMembershipType reads the five types and the names clubs use for them', () => {
  for (const [raw, want] of [
    ['full', 'full'], ['Full', 'full'], ['FULL MEMBER', 'full'], ['Ordinary', 'full'], ['Playing member', 'full'],
    ['social', 'social'], ['Non-playing', 'social'], ['non_playing membership', 'social'],
    ['Junior', 'junior'], [' guest ', 'guest'], ['Honorary', 'honorary'], ['Honourary member', 'honorary'],
  ] as const) assert.equal(parseMembershipType(raw), want, raw)
  for (const raw of ['', '   ', null, undefined, 'Platinum', 'corporate', 'full-ish']) assert.equal(parseMembershipType(raw), null, String(raw))
})

test('parsePaidUntil reads ISO and day-first dates and rejects the rest', () => {
  assert.equal(parsePaidUntil('2027-03-31'), '2027-03-31')
  assert.equal(parsePaidUntil('31/03/2027'), '2027-03-31')
  assert.equal(parsePaidUntil('1-4-2027'), '2027-04-01')
  assert.equal(parsePaidUntil('31/02/2027'), null)
  assert.equal(parsePaidUntil('March 2027'), null)
  assert.equal(parsePaidUntil(''), null)
  assert.equal(parsePaidUntil(undefined), null)
})

test('good standing is active and not past the paid-until date', () => {
  assert.equal(inGoodStanding({ status: 'active', renewal_date: null }, '2026-12-18'), true)
  assert.equal(inGoodStanding({ status: 'active', renewal_date: '2026-12-18' }, '2026-12-18'), true)
  assert.equal(inGoodStanding({ status: 'active', renewal_date: '2026-12-17' }, '2026-12-18'), false)
  assert.equal(inGoodStanding({ status: 'suspended', renewal_date: null }, '2026-12-18'), false)
})

test('kmBetween: Karen to Muthaiga is about 15 km', () => {
  const d = kmBetween(-1.3236, 36.7156, -1.2462, 36.8355)
  assert.ok(d > 14 && d < 17, String(d))
})

test('lastMonths ends with this month and covers whole months', () => {
  const months = lastMonths(3, new Date(2026, 0, 15))
  assert.deepEqual(months.map(m => [m.from, m.to]), [
    ['2025-11-01', '2025-11-30'], ['2025-12-01', '2025-12-31'], ['2026-01-01', '2026-01-31'],
  ])
})

test('describeWeekdays', () => {
  assert.equal(describeWeekdays([3]), 'Wednesdays')
  assert.equal(describeWeekdays([7, 6]), 'Saturdays and Sundays')
  assert.equal(describeWeekdays([1, 3, 5]), 'Mon, Wed and Fri')
})

test('the report CSV has a row per partner per month and totals, quoting commas', () => {
  const rows = [
    { month: 'Nov 2026', partner_club_id: 'a', partner_name: 'Windsor Golf Hotel, Nairobi', visits_in: 2, visits_out: 1, fees_in_kes: 4000, balance: 1 },
    { month: 'Dec 2026', partner_club_id: 'a', partner_name: 'Windsor Golf Hotel, Nairobi', visits_in: 1, visits_out: 3, fees_in_kes: 2000, balance: -2 },
  ]
  const csv = reportCsv(rows).trim().split('\n')
  assert.equal(csv.length, 4)
  assert.equal(csv[1], 'Nov 2026,"Windsor Golf Hotel, Nairobi",2,1,1,4000')
  assert.equal(csv[3], 'Total,"Windsor Golf Hotel, Nairobi",3,4,-1,6000')
  assert.equal(totalsByPartner(rows)[0].visits_out, 4)
})

// ── The demo story ─────────────────────────────────────────────────────────

test('demo: Karen has Sigona and Muthaiga active, Limuru waiting, Arusha off-platform', async () => {
  const supabase = client()
  const { data: agreements } = await supabase.from('reciprocal_agreements').select('*')
  const status = Object.fromEntries(agreements.map((a: { id: string; status: string }) => [a.id, a.status]))
  assert.deepEqual(status, { 'demo-agr-sigona': 'active', 'demo-agr-muthaiga': 'active', 'demo-agr-limuru': 'proposed' })
  const limuru = agreements.find((a: { id: string }) => a.id === 'demo-agr-limuru')
  assert.notEqual(limuru.proposed_by_club, DEMO_CLUB.id)
  for (const a of agreements) assert.ok(a.club_a < a.club_b)

  const { data: off } = await supabase.from('reciprocal_offplatform_partners').select('name').eq('club_id', DEMO_CLUB.id)
  assert.deepEqual(off.map((o: { name: string }) => o.name), ['Arusha Gymkhana Club'])

  const { data: terms } = await supabase.from('reciprocal_terms').select('*').eq('host_club_id', 'demo-club-sigona').single()
  assert.equal(terms.fee_kes_18, 1500)
  assert.equal(terms.fee_kes_9, 900)
  assert.deepEqual(terms.blocked_weekdays, [3])
  assert.equal(terms.certificate_required, 'weekends')
  const { data: muthaiga } = await supabase.from('reciprocal_terms').select('*').eq('host_club_id', 'demo-club-muthaiga').single()
  assert.equal(muthaiga.fee_kes_9, null)
  assert.equal(muthaiga.home_approval, 'manual')
})

test('demo: one pending request, approved with one call', async () => {
  const supabase = client()
  const { data: pending } = await supabase.from('reciprocal_passes').select('*').eq('home_club_id', DEMO_CLUB.id).eq('status', 'requested')
  assert.equal(pending.length, 1)
  const { data: decided, error } = await supabase.rpc('decide_reciprocal_pass', { p_pass: pending[0].id, p_approve: true })
  assert.equal(error, null)
  assert.equal(decided.status, 'approved')
  const again = await supabase.rpc('decide_reciprocal_pass', { p_pass: pending[0].id, p_approve: false })
  assert.equal(again.error?.message, 'not_requested')
})

test('demo: a desk scanner typing the whole QR link finds the pass, case intact', async () => {
  const db = buildDemoDb()
  const supabase = createDemoClient(db)
  const pass = (db.reciprocal_passes as { code: string; token: string; id: string }[]).find(p => p.code === DEMO_PASS_CODE)!
  const scanned = `scorecaddie://pass/${pass.token}`
  assert.ok(scanned.length > 7, 'longer than a typed code')
  assert.notEqual(pass.token, pass.token.toUpperCase(), 'the demo token has lower case, like a real one')

  const key = parsePassInput(scanned)
  assert.equal(key, pass.token)
  const { data } = await supabase.rpc('preview_reciprocal_pass', { p_token_or_code: key })
  assert.equal(data.pass_id, pass.id)
  assert.equal(data.problem, null)

  // What the box used to do (uppercase the input) loses the pass.
  const { data: upper } = await supabase.rpc('preview_reciprocal_pass', { p_token_or_code: parsePassInput(scanned.toUpperCase()) })
  assert.notEqual(upper?.pass_id, pass.id)
})

test('demo: the check-in code previews clean and checks in once', async () => {
  const supabase = client()
  const { data: preview } = await supabase.rpc('preview_reciprocal_pass', { p_token_or_code: DEMO_PASS_CODE })
  assert.equal(preview.problem, null)
  assert.equal(preview.home_club_name, 'Sigona Golf Club')
  assert.equal(preview.good_standing, true)
  assert.equal(preview.fee_kes, 2000)
  assert.ok(preview.visits_used < preview.visits_cap, 'the demo visitor is still under the cap')

  const { data: visit, error } = await supabase.rpc('check_in_reciprocal', { p_pass: preview.pass_id })
  assert.equal(error, null)
  assert.equal(visit.host_club_id, DEMO_CLUB.id)
  const { data: after } = await supabase.rpc('preview_reciprocal_pass', { p_token_or_code: DEMO_PASS_CODE })
  assert.equal(after.problem, 'already_used')
  const twice = await supabase.rpc('check_in_reciprocal', { p_pass: preview.pass_id })
  assert.equal(twice.error?.message, 'already_used')
})

test('demo: each problem code has a pass', async () => {
  const supabase = client()
  const expect: Record<string, string | null> = {
    USED42: 'already_used', MTG9WK: 'wrong_date', XPRD77: 'expired', NGS3TB: 'not_good_standing', WRG8CL: 'wrong_club', MTH7RQ: 'wrong_club',
  }
  for (const [code, problem] of Object.entries(expect)) {
    const { data } = await supabase.rpc('preview_reciprocal_pass', { p_token_or_code: code })
    assert.equal(data.problem, problem, code)
  }
  const { data: none } = await supabase.rpc('preview_reciprocal_pass', { p_token_or_code: 'ZZZZ22' })
  assert.equal(none, null)
})

test('demo: nobody goes over the visit cap, on any day of the year', () => {
  for (let i = 0; i < 365; i++) {
    const now = new Date(2026, 0, 1 + i, 10, 0)
    const db = buildDemoDb(now)
    const capOf = (termsId: string) => db.reciprocal_terms.find(t => t.id === termsId)?.visits_per_period
    const visitsIn = (player: string, host: string, month: string) =>
      db.reciprocal_visits.filter(v => v.player_id === player && v.host_club_id === host && v.played_on.startsWith(month)).length

    for (const v of db.reciprocal_visits) {
      const cap = capOf(db.reciprocal_passes.find(p => p.id === v.pass_id)?.terms_id)
      const used = visitsIn(v.player_id, v.host_club_id, v.played_on.slice(0, 7))
      assert.ok(used <= cap, `${now.toDateString()}: ${v.player_id} made ${used} visits in a month, cap ${cap}`)
    }
    // A pass still to be used needs a visit left for it.
    for (const p of db.reciprocal_passes.filter(p => p.status === 'approved')) {
      const used = visitsIn(p.player_id, p.host_club_id, p.play_date.slice(0, 7))
      assert.ok(used < capOf(p.terms_id), `${now.toDateString()}: ${p.code} has no visit left`)
    }
  }
})

test('demo: the report counts a month of visits both ways with Sigona', async () => {
  const supabase = client()
  const today = new Date()
  const from = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 31)
  const p = (n: number) => String(n).padStart(2, '0')
  const ymd = (d: Date) => `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
  const { data } = await supabase.rpc('reciprocal_report', { p_from: ymd(from), p_to: ymd(today) })
  const sigona = data.find((r: { partner_name: string }) => r.partner_name === 'Sigona Golf Club')
  assert.ok(sigona.visits_in >= 8, JSON.stringify(sigona))
  assert.ok(sigona.visits_out >= 10, JSON.stringify(sigona))
  assert.equal(sigona.balance, sigona.visits_in - sigona.visits_out)
  assert.ok(sigona.fees_in_kes > 0)
  assert.ok(!data.some((r: { partner_name: string }) => r.partner_name === 'Limuru Country Club'))
})

test('demo: agreements can be accepted, paused, resumed, ended and proposed again', async () => {
  const supabase = client()
  assert.equal((await supabase.rpc('respond_reciprocal_agreement', { p_agreement: 'demo-agr-limuru', p_accept: true })).error, null)
  assert.equal((await supabase.rpc('set_reciprocal_agreement_status', { p_agreement: 'demo-agr-limuru', p_status: 'paused' })).error, null)
  assert.equal((await supabase.rpc('set_reciprocal_agreement_status', { p_agreement: 'demo-agr-limuru', p_status: 'active' })).error, null)
  assert.equal((await supabase.rpc('set_reciprocal_agreement_status', { p_agreement: 'demo-agr-limuru', p_status: 'ended' })).error, null)
  const proposed = await supabase.rpc('propose_reciprocal_agreement', { p_partner: 'demo-club-limuru' })
  assert.equal(proposed.data.status, 'proposed')
  assert.equal(proposed.data.proposed_by_club, DEMO_CLUB.id)
  assert.ok(proposed.data.distance_km > 20)
  const dup = await supabase.rpc('propose_reciprocal_agreement', { p_partner: 'demo-club-sigona' })
  assert.equal(dup.error?.message, 'agreement_exists')

  const fresh = await supabase.rpc('propose_reciprocal_agreement', { p_partner: 'demo-club-vipingo' })
  const { data: terms } = await supabase.from('reciprocal_terms').select('*').eq('agreement_id', fresh.data.id)
  assert.equal(terms.length, 2)
})

test('demo: host terms save, home approval is the home side only', async () => {
  const supabase = client()
  const saved = await supabase.rpc('upsert_reciprocal_terms', { p_agreement: 'demo-agr-sigona', p_terms: { fee_kes_18: 2200, home_approval: 'manual' } })
  assert.equal(saved.data.fee_kes_18, 2200)
  assert.equal(saved.data.host_club_id, DEMO_CLUB.id)
  assert.equal(saved.data.home_approval, 'auto')
  const own = await supabase.rpc('set_reciprocal_home_approval', { p_terms: saved.data.id, p_mode: 'manual' })
  assert.equal(own.error?.message, 'not_home_club')
  const theirs = await supabase.rpc('set_reciprocal_home_approval', { p_terms: 'demo-terms-sigona-host', p_mode: 'manual' })
  assert.equal(theirs.data.home_approval, 'manual')
})

test('demo: reciprocal bookings on the tee sheet carry the fee and pass', async () => {
  const supabase = client()
  const { data } = await supabase.from('casual_tee_time_bookings').select('id, fee_kes, pass_id').eq('rate_type', 'reciprocal')
  assert.ok(data.length >= 3)
  assert.ok(data.every((b: { fee_kes: number; pass_id: string }) => b.fee_kes > 0 && b.pass_id))
})
