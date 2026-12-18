import { test } from 'node:test'
import assert from 'node:assert/strict'
import { clubToday } from '../lib/dates'

test('clubToday is the Nairobi day, not the UTC day', () => {
  // 22:30 UTC on 17 Dec is 01:30 on 18 Dec in Nairobi.
  assert.equal(clubToday(new Date('2026-12-17T22:30:00Z')), '2026-12-18')
  assert.equal(clubToday(new Date('2026-12-17T20:59:00Z')), '2026-12-17')
})
