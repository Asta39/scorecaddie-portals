import { test } from 'node:test'
import assert from 'node:assert/strict'
import { REVEAL_START, isHidden, onReport } from '../lib/reveal'

test('nothing is hidden until the observer has reported, so pictures show if it never fires', () => {
  assert.equal(isHidden(REVEAL_START), false)
})

test('a picture below the fold hides on the first report and shows when it scrolls in', () => {
  const armed = onReport(REVEAL_START, { intersecting: false, below: true })
  assert.equal(isHidden(armed), true)
  // Later reports while still below keep it waiting, not shown.
  assert.equal(isHidden(onReport(armed, { intersecting: false, below: true })), true)
  const shown = onReport(armed, { intersecting: true, below: false })
  assert.equal(isHidden(shown), false)
  assert.equal(shown.done, true)
})

test('a picture already on screen, or scrolled past above, is never hidden', () => {
  const onScreen = onReport(REVEAL_START, { intersecting: true, below: false })
  assert.equal(isHidden(onScreen), false)
  assert.equal(onScreen.done, true)
  const above = onReport(REVEAL_START, { intersecting: false, below: false })
  assert.equal(isHidden(above), false)
  assert.equal(above.done, true)
  // Once settled, a later report changes nothing.
  assert.deepEqual(onReport(above, { intersecting: false, below: true }), above)
})
