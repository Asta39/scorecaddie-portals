import { test } from 'node:test'
import assert from 'node:assert/strict'
import { notifyHref } from '../lib/notify'

test('"Get notified" jumps to the form on a page that has one', () => {
  assert.equal(notifyHref(true), '#get-notified')
})

test('"Get notified" on a page with no form goes to the home page form', () => {
  assert.equal(notifyHref(false), '/#get-notified')
})
