import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { SiteFooter } from '../components/site-footer'

test('the footer, on every page, says the pictures show made-up people', () => {
  const html = renderToStaticMarkup(createElement(SiteFooter))
  assert.match(html, /Pictures show the app with made-up players, coaches and scores\./)
})

const html = renderToStaticMarkup(createElement(SiteFooter))

test('the footer is a card of link columns, like concat: the app, explore, and the small print', () => {
  for (const heading of ['The app', 'Explore']) assert.match(html, new RegExp(`>${heading}<`))
  for (const href of ['/golfers', '/coaches', '/clubs', '/privacy', '/#get-notified']) assert.match(html, new RegExp(`href="${href}"`))
  assert.match(html, /© 2026 ScoreCaddie/)
})

test('every "/#…" link in the footer lands on a real home section or the sign-up', async () => {
  const { homeSections } = await import('../content/home')
  const ids = new Set([...homeSections.map((s: { id: string }) => s.id), 'get-notified'])
  const anchors = [...html.matchAll(/href="\/#([^"]+)"/g)].map((m) => m[1])
  assert.ok(anchors.length >= 5, `only ${anchors.length} section links`)
  for (const a of anchors) assert.ok(ids.has(a), `/#${a} is not a home section`)
})

test('the giant wordmark is decoration: hidden from screen readers', () => {
  const mark = html.match(/<[^>]*data-wordmark[^>]*>/)?.[0]
  assert.ok(mark, 'no giant wordmark')
  assert.match(mark, /aria-hidden="true"/)
})
