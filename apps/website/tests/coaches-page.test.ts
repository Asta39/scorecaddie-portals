import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { join } from 'node:path'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import Coaches from '../app/coaches/page'
import { coachPictures, coachSections } from '../content/coaches'
import { golferPictures } from '../content/golfers'
import { heroPhone, homePictures } from '../content/home'
import { todayPhones } from '../components/today-card'
import { picturesOf, pointsOf } from '../content/types'
import { imageSize } from './image-size'

const html = renderToStaticMarkup(createElement(Coaches))
const decode = (s: string) => s.replace(/&#x27;|&#39;/g, "'").replace(/&amp;/g, '&').replace(/&quot;/g, '"')
const text = (s: string) => decode(s.replace(/<[^>]+>/g, ''))
const fileOf = (src: string) => join(__dirname, '..', 'public', src)

test('/coaches has no table of contents', () => {
  assert.doesNotMatch(html, /On this page/)
  assert.doesNotMatch(html, /aria-label="Chapters"/)
  assert.doesNotMatch(html, /chapter-bar/)
})

test('the hero is as it was: the coaches photo, the deep fade, the title, the lead and the sign-up', () => {
  assert.match(html, /coaches-hero\.webp/)
  assert.match(html, /object-\[50%_0%\]/)
  assert.match(html, /hero-fade-deep/)
  assert.match(text(html), /Your sessions, students, drills and money, run from your phone\./)
  assert.match(html, /name="source" value="coaches-hero"/)
  assert.match(html, /id="get-notified"/, 'the header’s Get notified has nowhere to go')
})

test('one h1, the hero’s, and headings never skip a level', () => {
  assert.equal(html.match(/<h1[\s>]/g)?.length, 1)
  assert.match(text(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)![1]), /For coaches\./)
  const levels = [...html.matchAll(/<h([1-6])[\s>]/g)].map((m) => Number(m[1]))
  assert.equal(levels[0], 1)
  for (let i = 1; i < levels.length; i++) assert.ok(levels[i] <= levels[i - 1] + 1, `h${levels[i - 1]} then h${levels[i]}`)
})

test('8 to 10 sections, with unique URL-safe ids that clash with nothing else on the page', () => {
  assert.ok(coachSections.length >= 8 && coachSections.length <= 10, `${coachSections.length} sections`)
  const ids = coachSections.map((s) => s.id)
  for (const id of ids) assert.match(id, /^[a-z0-9-]+$/, id)
  assert.equal(new Set(ids).size, ids.length, `duplicate id in ${ids.join(', ')}`)
  for (const id of ids) assert.equal(html.match(new RegExp(`id="${id}"`, 'g'))?.length, 1, `id="${id}" is on the page more than once`)
})

test('each section has an eyebrow, an h2, a body and at least two points with a title and a line', () => {
  for (const s of coachSections) {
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
  for (const s of coachSections) {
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
  const key = (s: (typeof coachSections)[number]) => (s.layout === 'split' ? `split-${s.side}` : s.layout)
  for (let i = 1; i < coachSections.length; i++) {
    assert.notEqual(key(coachSections[i]), key(coachSections[i - 1]), `${coachSections[i - 1].id} and ${coachSections[i].id}`)
  }
})

test('each section gets the pictures its layout is built for', () => {
  for (const s of coachSections) {
    // A split may show one screen alone; every other layout shows at least two pictures.
    assert.ok(picturesOf(s).length >= (s.layout === 'split' ? 1 : 2), `${s.id}: too few pictures`)
    if (s.layout === 'split') {
      assert.equal(s.main.kind, 'screen', `${s.id}: a split leads with a whole screen`)
      assert.ok([s.float, ...(s.beside ?? [])].every((p) => !p || p.kind === 'card'), `${s.id}: only cards float over or sit beside the screen`)
      assert.ok(s.points.length >= 2 && s.points.length <= 4, `${s.id}: a split has 2 to 4 points down the side`)
    }
    if (s.layout === 'spotlight') {
      assert.ok(s.pictures.length >= 2 && s.pictures.length <= 3, `${s.id}: a spotlight has 2 or 3 big pictures`)
      assert.ok(s.pictures.every((p) => p.kind === 'screen'), `${s.id}: a spotlight shows whole screens`)
      assert.ok(s.points.length >= 3 && s.points.length <= 4, `${s.id}: a spec strip has 3 or 4 points`)
    }
    if (s.layout === 'stage') assert.ok(s.items.length >= 2 && s.items.length <= 4, `${s.id}: a stage has 2 to 4 pictures`)
    if (s.layout === 'strip') assert.ok(s.items.length >= 3 && s.items.length <= 6, `${s.id}: a strip has 3 to 6 pictures`)
    if (s.layout === 'bento') assert.ok(s.tiles.length >= 2 && s.tiles.length <= 4, `${s.id}: a bento has 2 to 4 tiles`)
  }
})

test('every picture is a coach file that exists at its stated size, at most 400 KB, with alt text, shown once', () => {
  const srcs = coachPictures().map((p) => p.src)
  assert.equal(new Set(srcs).size, srcs.length, 'a picture is used twice')
  for (const p of coachPictures()) {
    assert.match(p.src, /^\/shots\/coach\//, `${p.src} is not a coach picture`)
    assert.ok(existsSync(fileOf(p.src)), `missing ${p.src}`)
    assert.deepEqual(imageSize(fileOf(p.src)), [p.width, p.height], p.src)
    assert.ok(statSync(fileOf(p.src)).size <= 400 * 1024, `${p.src} is over 400 KB`)
    assert.ok(p.alt.trim().length >= 12, `alt too short for ${p.src}`)
  }
})

test('no coach picture is a home or golfers picture, by path or by bytes', () => {
  const hash = (src: string) => createHash('sha256').update(readFileSync(fileOf(src))).digest('hex')
  const others = [heroPhone, todayPhones.golfer, todayPhones.coach, ...homePictures(), ...golferPictures()]
  const srcs = new Map(others.map((p) => [p.src, p.src]))
  const hashes = new Map(others.map((p) => [hash(p.src), p.src]))
  for (const { src } of coachPictures()) {
    assert.ok(!srcs.has(src), `${src} is also on another page`)
    assert.ok(!hashes.has(hash(src)), `${src} is the same picture as ${hashes.get(hash(src))}`)
  }
})

test('every picture is on the page, lazy, with its alt text, size and sizes', () => {
  const imgs = [...html.matchAll(/<img[^>]*>/g)].map((m) => decode(m[0]))
  for (const p of coachPictures()) {
    const tag = imgs.find((t) => t.includes(encodeURIComponent(p.src)))
    assert.ok(tag, `${p.src} is not on the page`)
    assert.ok(tag.includes(`alt="${p.alt}"`), `${p.src}: alt`)
    assert.ok(tag.includes(`width="${p.width}"`) && tag.includes(`height="${p.height}"`), `${p.src}: width/height`)
    assert.match(tag, /loading="lazy"/, `${p.src}: not lazy`)
    assert.match(tag, /sizes="[^"]+"/, `${p.src}: no sizes`)
  }
})

test('money is in KES and M-Pesa, never another currency', () => {
  const copy = coachSections.flatMap((s) => [s.title, s.body, ...pointsOf(s).flatMap((p) => [p.title, p.line])]).join(' ')
  assert.match(copy, /M-Pesa/)
  assert.match(copy, /KES/)
  assert.doesNotMatch(copy, /\$|USD|£|€|Ksh|KSh/)
})

test('the page ends with a quiet link to /golfers, then the closing sign-up', () => {
  const link = html.search(/<a[^>]*href="\/golfers"[^>]*>See ScoreCaddie for golfers/)
  assert.ok(link > 0, 'no link to /golfers')
  assert.ok(text(html).includes('Play as well?'))
  const last = html.indexOf(`<section aria-labelledby="${coachSections.at(-1)!.id}"`)
  const closing = html.indexOf('name="source" value="coaches-closing"')
  assert.ok(closing > 0, 'no closing sign-up')
  assert.ok(last < link && link < closing, 'the golfers link is not between the last section and the closing sign-up')
})
