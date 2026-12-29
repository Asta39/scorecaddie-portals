import { test } from 'node:test'
import assert from 'node:assert/strict'
import { isNetScoreOutdated, parsePlayingHandicap, scoredWith } from '../lib/playing-handicap'
import { buildDemoDb } from '../lib/demo/fixtures'

test('whole numbers from -10 to 54 are accepted', () => {
  assert.equal(parsePlayingHandicap('14'), 14)
  assert.equal(parsePlayingHandicap(' 14 '), 14)
  assert.equal(parsePlayingHandicap('0'), 0)
  assert.ok(Object.is(parsePlayingHandicap('-0'), 0))
  assert.equal(parsePlayingHandicap('-10'), -10)
  assert.equal(parsePlayingHandicap('54'), 54)
})

test('anything else is refused', () => {
  for (const bad of ['', ' ', '-', '-11', '55', '12.5', '1e1', '+2', 'ten', '0x10']) {
    assert.equal(parsePlayingHandicap(bad), null, bad)
  }
})

const result = (gross: number | null, net: number | null, status = 'active') =>
  ({ gross_score: gross, net_score: net, result_status: status })

test('a result shows the playing handicap it was scored with', () => {
  assert.equal(scoredWith(result(84, 68)), 16)
  assert.equal(scoredWith(result(70, 72)), -2)
  assert.equal(scoredWith(result(84, 71.6)), 12.4)
  assert.equal(scoredWith(result(null, null)), null)
  assert.equal(scoredWith(undefined), null)
})

test('a net score is out of date once the playing handicap changes', () => {
  assert.equal(isNetScoreOutdated(16, result(84, 68)), false)
  assert.equal(isNetScoreOutdated(14, result(84, 68)), true)
  assert.equal(isNetScoreOutdated(14, undefined), false)
  // No playing handicap scores as 0.
  assert.equal(isNetScoreOutdated(null, result(84, 84)), false)
  assert.equal(isNetScoreOutdated(null, result(84, 68)), true)
  // Saving a card again would put a disqualified player back in, so don't ask for it.
  assert.equal(isNetScoreOutdated(14, result(84, 68, 'dsq')), false)
})

test('demo: the start sheet and results use the entry\'s playing handicap, like the database', () => {
  const db = buildDemoDb(new Date(2026, 11, 17, 10, 0))
  const entries = new Map(db.competition_entries.map(e => [e.id, e]))
  for (const row of db.competition_starting_sheet) {
    assert.equal(row.playing_handicap, entries.get(row.entry_id)?.playing_handicap, row.id)
  }
  for (const lb of db.competition_leaderboard) {
    const entry = db.competition_entries.find(e => e.competition_id === lb.competition_id && e.player_id === lb.player_id)
    assert.equal(isNetScoreOutdated(entry?.playing_handicap, lb as ReturnType<typeof result>), false, lb.full_name)
  }
})
