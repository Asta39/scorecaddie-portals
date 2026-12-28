import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  chunk, countPlayers, groupErrors, MAX_REPORTS, messageShape, parseClearIds, periodFrom, periodStart, plural, seenAt,
  type AppErrorRow,
} from '../lib/error-log'

let n = 0
const row = (over: Partial<AppErrorRow> = {}): AppErrorRow => ({
  id: `00000000-0000-0000-0000-${String(++n).padStart(12, '0')}`,
  user_id: 'player-1',
  app_version: '1.0.0+1',
  platform: 'ios',
  place: 'round upload',
  message: 'Bad state: Round 12 has no course',
  stack: null,
  occurrences: 1,
  occurred_at: '2026-12-28T09:00:00Z',
  created_at: '2026-12-28T09:01:00Z',
  ...over,
})

test('reports that differ only by a number or id are one problem', () => {
  assert.equal(messageShape('Round 12 has no course'), messageShape('Round 57 has no course'))
  assert.equal(
    messageShape('course 3f2504e0-4f89-41d3-9a0c-0305e82c3301 missing'),
    messageShape('course aaaaaaaa-4f89-41d3-9a0c-0305e82c3301 missing'),
  )
  assert.notEqual(messageShape('Round 12 has no course'), messageShape('Round 12 has no tee'))
})

test('a group counts repeats and players, and keeps every id', () => {
  const rows = [
    row({ occurrences: 5 }),
    row({ message: 'Bad state: Round 57 has no course', user_id: 'player-2', occurred_at: '2026-12-28T10:00:00Z', created_at: '2026-12-28T10:00:00Z' }),
    row({ occurrences: 2, app_version: '1.0.0+10', platform: 'android' }),
  ]
  const [group, ...rest] = groupErrors(rows)
  assert.equal(rest.length, 0)
  assert.equal(group.times, 8)
  assert.equal(group.players.length, 2)
  assert.equal(group.players.find((p) => p.userId === 'player-1')?.times, 7)
  assert.equal(group.message, 'Bad state: Round 57 has no course')
  assert.deepEqual(group.versions, ['1.0.0+10', '1.0.0+1'])
  assert.deepEqual(group.platforms, ['android', 'ios'])
  assert.deepEqual([...group.ids].sort(), rows.map((r) => r.id).sort())
})

test('the same message in two places is two problems, most recent first', () => {
  const groups = groupErrors([
    row({ place: 'round upload', occurred_at: '2026-12-28T08:00:00Z' }),
    row({ place: 'practice upload', occurred_at: '2026-12-28T09:00:00Z' }),
  ])
  assert.deepEqual(groups.map((g) => g.place), ['practice upload', 'round upload'])
  assert.equal(countPlayers(groups), 1)
})

test('the stack comes from the latest report that has one', () => {
  const [group] = groupErrors([
    row({ stack: 'old', occurred_at: '2026-12-28T07:00:00Z' }),
    row({ stack: 'newer', occurred_at: '2026-12-28T08:00:00Z' }),
    row({ stack: null, occurred_at: '2026-12-28T09:00:00Z' }),
  ])
  assert.equal(group.stack, 'newer')
})

test('a phone clock running ahead cannot report the future', () => {
  assert.equal(seenAt({ occurred_at: '2030-01-01T00:00:00Z', created_at: '2026-12-28T09:00:00Z' }), '2026-12-28T09:00:00.000Z')
  assert.equal(seenAt({ occurred_at: '2026-12-27T09:00:00+03:00', created_at: '2026-12-28T09:00:00Z' }), '2026-12-27T06:00:00.000Z')
})

test('an unknown period falls back to 7 days', () => {
  const now = new Date('2026-12-28T12:00:00Z')
  assert.equal(periodFrom(undefined).key, '7')
  assert.equal(periodFrom('nonsense').key, '7')
  assert.equal(periodFrom(['1', '30']).key, '7')
  assert.equal(periodStart(periodFrom('1'), now), '2026-12-27T12:00:00.000Z')
  assert.equal(periodStart(periodFrom('all'), now), null)
})

test('a clear request must be a list of report ids', () => {
  const id = '3f2504e0-4f89-41d3-9a0c-0305e82c3301'
  assert.deepEqual(parseClearIds({ ids: [id] }), [id])
  for (const bad of [null, {}, { ids: [] }, { ids: 'all' }, { ids: [id, 'x'] }, { ids: [1] }, { ids: Array(MAX_REPORTS + 1).fill(id) }]) {
    assert.equal(parseClearIds(bad), null)
  }
})

test('helpers', () => {
  assert.equal(plural(1, 'player'), '1 player')
  assert.equal(plural(0, 'player'), '0 players')
  assert.deepEqual(chunk([1, 2, 3], 2), [[1, 2], [3]])
})
