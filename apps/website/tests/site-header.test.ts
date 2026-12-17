import { test } from 'node:test'
import assert from 'node:assert/strict'
import { notifyHref } from '../lib/notify'

test('"Get notified" jumps to the form on a page that has one', () => {
  assert.equal(notifyHref(true), '#get-notified')
})

test('"Get notified" on a page with no form goes to the home page form', () => {
  assert.equal(notifyHref(false), '/#get-notified')
})

import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { SiteHeader } from '../components/site-header'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

for (const overPhoto of [true, false]) {
  test(`the header is one small floating pill with only the logo, Golfers, Coaches and Get notified (overPhoto ${overPhoto})`, () => {
    const html = renderToStaticMarkup(createElement(SiteHeader, { overPhoto, signupOnPage: overPhoto }))
    const nav = html.match(/<nav aria-label="Main"[^>]*>/)?.[0]
    assert.ok(nav, 'no main nav')
    assert.match(nav, /rounded-full/, 'the nav is not a pill')
    assert.match(nav, /w-max|inline-flex/, 'the pill stretches instead of hugging its contents')
    assert.doesNotMatch(html, /border-b/, 'a full-width bar edge is still there')
    const inNav = html.slice(html.indexOf('<nav aria-label="Main"'), html.indexOf('</nav>'))
    const hrefs = [...inNav.matchAll(/href="([^"]+)"/g)].map((m) => m[1])
    assert.deepEqual(hrefs, ['/', '/golfers', '/coaches', overPhoto ? '#get-notified' : '/#get-notified'])
  })
}

test('the chapter chip row pulls out by the real gutter, not a fixed 20px', () => {
  const src = readFileSync(join(__dirname, '../components/chapter-nav.tsx'), 'utf8')
  assert.match(src, /-mx-gutter/)
  assert.doesNotMatch(src, /-mx-5/)
})
