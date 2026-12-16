import { test } from 'node:test'
import assert from 'node:assert/strict'
import { tones } from '../lib/tokens'

test('tones match the app FoTone gradients', () => {
  assert.deepEqual(tones.green, ['#7FD14A', '#2E7D1F'])
  assert.deepEqual(tones.teal, ['#45C6DC', '#178EA4'])
  assert.equal(Object.keys(tones).length, 6)
})
