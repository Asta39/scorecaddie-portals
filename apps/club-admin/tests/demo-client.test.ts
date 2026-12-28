import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createDemoClient } from '../lib/demo/client'
import { buildDemoDb, DEMO_ADMIN, DEMO_CLUB } from '../lib/demo/fixtures'

// A Thursday, the day the website's app screenshots were taken.
const now = new Date(2026, 11, 17, 10, 0)
const client = () => createDemoClient(buildDemoDb(now))

test('the session is the made-up club admin', async () => {
  const supabase = client()
  const { data } = await supabase.auth.getSession()
  assert.equal(data.session?.user.id, DEMO_ADMIN.id)
  assert.match(data.session?.user.email ?? '', /\.example$/)
  const { data: claims } = await supabase.auth.getClaims()
  assert.equal(claims?.claims.sub, DEMO_ADMIN.id)
})

test('club_admins embeds the club, like PostgREST', async () => {
  const { data, error } = await client()
    .from('club_admins')
    .select('club_id, name, email, clubs(name, course_id)')
    .eq('user_id', DEMO_ADMIN.id)
    .single()
  assert.equal(error, null)
  assert.equal(data.club_id, DEMO_CLUB.id)
  assert.equal(data.clubs.name, 'Karen Country Club')
  assert.equal(Object.keys(data.clubs).sort().join(','), 'course_id,name')
})

test('competitions come back newest first, with the Monthly Medal open on Sun 20 Dec', async () => {
  const { data } = await client()
    .from('competitions')
    .select('*')
    .eq('club_id', DEMO_CLUB.id)
    .order('start_date', { ascending: false })
  const medal = data.find((c: { name: string; is_template: boolean }) => c.name === 'Monthly Medal' && !c.is_template)
  assert.equal(medal.status, 'open_for_entry')
  const start = new Date(medal.start_date)
  assert.equal(start.getDate(), 20)
  assert.equal(start.getMonth(), 11)
  const dates = data.map((c: { start_date: string }) => c.start_date)
  assert.deepEqual(dates, [...dates].sort().reverse())
})

test('aliased embeds with an FK hint and renamed columns', async () => {
  const { data } = await client()
    .from('player_club_memberships')
    .select('id, player_id, status, user_profiles:User!player_club_memberships_player_id_fkey(name, handicap:handicapIndex)')
    .eq('club_id', DEMO_CLUB.id)
    .eq('status', 'active')
    .order('joined_at', { ascending: false })
    .range(0, 999)
  assert.ok(data.length >= 20)
  const kevin = data.find((m: { user_profiles: { name: string } }) => m.user_profiles.name === 'Kevin Kiprop')
  assert.equal(kevin.user_profiles.handicap, 16.2)
})

test('head counts and filters', async () => {
  const supabase = client()
  const all = await supabase.from('caddies').select('*', { count: 'exact', head: true }).eq('club_id', DEMO_CLUB.id).eq('is_active', true)
  assert.equal(all.data, null)
  assert.ok((all.count ?? 0) >= 20)
  const present = await supabase
    .from('caddie_attendance')
    .select('*', { count: 'exact', head: true })
    .eq('club_id', DEMO_CLUB.id)
    .eq('date', '2026-12-17')
    .not('time_in', 'is', null)
    .is('time_out', null)
    .eq('is_absent', false)
  assert.ok((present.count ?? 0) > 5)
})

test('nested embeds for the tee sheet', async () => {
  const { data } = await client()
    .from('casual_tee_time_bookings')
    .select(`
      id, tee_time,
      casual_tee_time_players (
        user_id, custom_name,
        User (
          name, handicap:handicapIndex,
          player_club_memberships!player_club_memberships_player_id_fkey ( club_id, status )
        )
      )
    `)
    .eq('course_id', DEMO_CLUB.course_id)
    .eq('booking_date', '2026-12-19')
    .neq('status', 'CANCELLED')
  const mine = data.find((b: { tee_time: string }) => b.tee_time === '07:40:00')
  const names = mine.casual_tee_time_players.map((p: { User: { name: string } }) => p.User.name).sort()
  assert.deepEqual(names, ['Brian Mwangi', 'Njeri Wambugu'])
  assert.equal(mine.casual_tee_time_players[0].User.player_club_memberships[0].club_id, DEMO_CLUB.id)
})

test('tee time slots run from the first to the last tee time', async () => {
  const { data } = await client().rpc('get_available_tee_times', { p_course_id: DEMO_CLUB.course_id, p_date: '2026-12-19' })
  assert.equal(data[0].time_slot, '06:30:00')
  const slot = data.find((s: { time_slot: string }) => s.time_slot === '07:40:00')
  assert.equal(slot.remaining_capacity, 2)
})

test('single() on no rows is an error; maybeSingle() is not', async () => {
  const supabase = client()
  const one = await supabase.from('competitions').select('*').eq('id', 'nope').single()
  assert.equal(one.data, null)
  assert.ok(one.error)
  const maybe = await supabase.from('competitions').select('*').eq('id', 'nope').maybeSingle()
  assert.equal(maybe.data, null)
  assert.equal(maybe.error, null)
})

test('writes succeed and change nothing', async () => {
  const supabase = client()
  const before = await supabase.from('club_posts').select('*').eq('club_id', DEMO_CLUB.id)
  const ins = await supabase.from('club_posts').insert({ club_id: DEMO_CLUB.id, title: 'x', content: 'y' })
  assert.equal(ins.error, null)
  const del = await supabase.from('club_posts').delete().eq('club_id', DEMO_CLUB.id)
  assert.equal(del.error, null)
  const after = await supabase.from('club_posts').select('*').eq('club_id', DEMO_CLUB.id)
  assert.equal(after.data.length, before.data.length)
})

test('no real-looking emails anywhere in the fixtures', () => {
  const text = JSON.stringify(buildDemoDb(now))
  const emails = text.match(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g) ?? []
  assert.ok(emails.length > 0)
  for (const e of emails) assert.match(e, /\.example$|@example\.com$/, e)
})
