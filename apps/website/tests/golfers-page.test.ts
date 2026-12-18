import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import Golfers from '../app/golfers/page'
import { golferPictures, golferSections } from '../content/golfers'
import { pointsOf } from '../content/types'

const html = renderToStaticMarkup(createElement(Golfers))
const decode = (s: string) => s.replace(/&#x27;|&#39;/g, "'").replace(/&amp;/g, '&').replace(/&quot;/g, '"')
const text = (s: string) => decode(s.replace(/<[^>]+>/g, ''))

test('/golfers has no table of contents', () => {
  assert.doesNotMatch(html, /On this page/)
  assert.doesNotMatch(html, /aria-label="Chapters"/)
  assert.doesNotMatch(html, /chapter-bar/)
})

test('one h1, the hero’s, and headings never skip a level', () => {
  assert.equal(html.match(/<h1[\s>]/g)?.length, 1)
  assert.match(text(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)![1]), /For golfers\./)
  const levels = [...html.matchAll(/<h([1-6])[\s>]/g)].map((m) => Number(m[1]))
  assert.equal(levels[0], 1)
  for (let i = 1; i < levels.length; i++) assert.ok(levels[i] <= levels[i - 1] + 1, `h${levels[i - 1]} then h${levels[i]}`)
})

test('section ids are unique and URL-safe, and clash with nothing else on the page', () => {
  const ids = golferSections.map((s) => s.id)
  for (const id of ids) assert.match(id, /^[a-z0-9-]+$/, id)
  assert.equal(new Set(ids).size, ids.length, `duplicate id in ${ids.join(', ')}`)
  for (const id of ids) assert.equal(html.match(new RegExp(`id="${id}"`, 'g'))?.length, 1, `id="${id}" is on the page more than once`)
})

test('each section has an eyebrow, an h2, a body and at least two points with a title and a line', () => {
  for (const s of golferSections) {
    assert.ok(s.eyebrow.trim().length > 0, `${s.id}: no eyebrow`)
    assert.ok(s.title.trim().length > 0, `${s.id}: no title`)
    assert.ok(s.body.trim().length > 0, `${s.id}: no body`)
    const points = pointsOf(s)
    assert.ok(points.length >= 2 && points.length <= 6, `${s.id}: ${points.length} points`)
    for (const p of points) {
      assert.ok(p.title.trim().length > 0 && p.line.trim().length > 0, `${s.id}: a point with no title or line`)
    }
  }
})

test('each section renders in order, named by its h2, with its eyebrow, body and points as h3s', () => {
  let from = html.indexOf('</h1>')
  for (const s of golferSections) {
    const at = html.indexOf(`<section aria-labelledby="${s.id}"`, from)
    assert.ok(at > from, `${s.id} missing or out of order`)
    const end = html.indexOf('</section>', at)
    const body = html.slice(at, end)
    const h2 = body.match(new RegExp(`<h2 id="${s.id}"[^>]*>([\\s\\S]*?)</h2>`))
    assert.ok(h2, `${s.id}: no h2 with its id`)
    assert.equal(text(h2[1]), s.title)
    assert.match(h2[0], /scroll-mt-/, `${s.id}: the h2 would hide under the header pill`)
    assert.ok(text(body).includes(s.eyebrow), `${s.id}: eyebrow missing`)
    assert.ok(text(body).includes(s.body), `${s.id}: body missing`)
    const h3s = [...body.matchAll(/<h3[^>]*>([\s\S]*?)<\/h3>/g)].map((m) => text(m[1]))
    for (const p of pointsOf(s)) {
      assert.ok(h3s.includes(p.title), `${s.id}: point "${p.title}" is not an h3`)
      assert.ok(text(body).includes(p.line), `${s.id}: line for "${p.title}" missing`)
    }
    from = at
  }
})

test('neighbouring sections never share a layout and side', () => {
  const key = (s: (typeof golferSections)[number]) => (s.layout === 'split' ? `split-${s.side}` : s.layout)
  for (let i = 1; i < golferSections.length; i++) {
    assert.notEqual(key(golferSections[i]), key(golferSections[i - 1]), `${golferSections[i - 1].id} and ${golferSections[i].id}`)
  }
})

test('every picture is on the page, lazy, with its alt text, size and sizes', () => {
  const imgs = [...html.matchAll(/<img[^>]*>/g)].map((m) => decode(m[0]))
  for (const p of golferPictures()) {
    const tag = imgs.find((t) => t.includes(encodeURIComponent(p.src)))
    assert.ok(tag, `${p.src} is not on the page`)
    assert.ok(tag.includes(`alt="${p.alt}"`), `${p.src}: alt`)
    assert.ok(tag.includes(`width="${p.width}"`) && tag.includes(`height="${p.height}"`), `${p.src}: width/height`)
    assert.match(tag, /loading="lazy"/, `${p.src}: not lazy`)
    assert.match(tag, /sizes="[^"]+"/, `${p.src}: no sizes`)
  }
})

test('the page ends with a quiet link to /coaches, then the closing sign-up', () => {
  const link = html.search(/<a[^>]*href="\/coaches"[^>]*>See ScoreCaddie for coaches/)
  assert.ok(link > 0, 'no link to /coaches')
  assert.ok(text(html).includes('Coaching your students?'))
  const last = html.indexOf(`<section aria-labelledby="${golferSections.at(-1)!.id}"`)
  const closing = html.indexOf('name="source" value="golfers-closing"')
  assert.ok(closing > 0, 'no closing sign-up')
  assert.ok(last < link && link < closing, 'the coaches link is not between the last section and the closing sign-up')
  assert.match(html, /name="source" value="golfers-hero"/, 'the hero sign-up is gone')
  assert.match(html, /id="get-notified"/, 'the header’s Get notified has nowhere to go')
})

test('reciprocal play follows booking: the rate as you book, the pass, My tee times and your club’s OK', () => {
  const ids = golferSections.map((s) => s.id)
  assert.equal(ids[ids.indexOf('booking') + 1], 'reciprocal', `reciprocal does not follow booking in ${ids.join(', ')}`)
  const s = golferSections.find((x) => x.id === 'reciprocal')!
  assert.equal(s.eyebrow, 'Reciprocal play')
  assert.equal(s.title, 'Play your club’s partner courses.')
  assert.equal(s.layout, 'bento')
  if (s.layout !== 'bento') return
  assert.deepEqual(
    s.tiles.map((t) => t.picture.src),
    ['/shots/player/reciprocal-rate.png', '/shots/player/reciprocal-pass.png', '/shots/player/reciprocal-tee-times.png', '/shots/player/reciprocal-approval.png'],
  )
  for (const t of s.tiles) assert.equal(t.picture.kind, 'screen', `${t.title}: a whole screen`)
  assert.match(html, /<section aria-labelledby="reciprocal"/)
})
