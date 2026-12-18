import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { join } from 'node:path'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import Clubs from '../app/clubs/page'
import Home from '../app/page'
import sitemap from '../app/sitemap'
import { clubPictures, clubSections, clubSources } from '../content/clubs'
import { coachPictures } from '../content/coaches'
import { golferPictures } from '../content/golfers'
import { heroPhone, homePictures } from '../content/home'
import { todayPhones } from '../components/today-card'
import { SiteFooter } from '../components/site-footer'
import { picturesOf, pointsOf } from '../content/types'
import { parseSignup } from '../lib/signup'
import { imageSize } from './image-size'

const html = renderToStaticMarkup(createElement(Clubs))
const decode = (s: string) => s.replace(/&#x27;|&#39;/g, "'").replace(/&amp;/g, '&').replace(/&quot;/g, '"')
const text = (s: string) => decode(s.replace(/<[^>]+>/g, ''))
const fileOf = (src: string) => join(__dirname, '..', 'public', src)
const hash = (src: string) => createHash('sha256').update(readFileSync(fileOf(src))).digest('hex')

test('the hero: no photo, the h1, the lead and the sign-up the header’s Get notified jumps to', () => {
  const hero = html.slice(0, html.indexOf('</h1>') + 2000)
  assert.doesNotMatch(hero, /hero-fade/, 'the clubs hero has no photo to fade')
  assert.equal(html.match(/<h1[\s>]/g)?.length, 1)
  assert.match(text(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)![1]), /For club members\./)
  assert.match(html, /name="source" value="clubs-hero"/)
  assert.match(html, /id="get-notified"/)
})

test('headings never skip a level, and there is no table of contents', () => {
  const levels = [...html.matchAll(/<h([1-6])[\s>]/g)].map((m) => Number(m[1]))
  assert.equal(levels[0], 1)
  for (let i = 1; i < levels.length; i++) assert.ok(levels[i] <= levels[i - 1] + 1, `h${levels[i - 1]} then h${levels[i]}`)
  assert.doesNotMatch(html, /On this page/)
})

test('the sections, in order: joining, news, competitions, tee times, the clubhouse, caddies, reciprocal play', () => {
  assert.deepEqual(
    clubSections.map((s) => s.id),
    ['join', 'news', 'competitions', 'tee-times', 'clubhouse', 'caddies', 'reciprocal'],
  )
  const ids = clubSections.map((s) => s.id)
  for (const id of ids) assert.equal(html.match(new RegExp(`id="${id}"`, 'g'))?.length, 1, `id="${id}" is on the page more than once`)
})

test('each section renders in order, named by its h2, with its eyebrow, body and points as h3s', () => {
  let from = html.indexOf('</h1>')
  for (const s of clubSections) {
    const at = html.indexOf(`<section aria-labelledby="${s.id}"`, from)
    assert.ok(at > from, `${s.id} missing or out of order`)
    const body = html.slice(at, html.indexOf('</section>', at))
    const h2 = body.match(new RegExp(`<h2 id="${s.id}"[^>]*>([\\s\\S]*?)</h2>`))
    assert.ok(h2, `${s.id}: no h2 with its id`)
    assert.equal(text(h2[1]), s.title)
    assert.match(h2[0], /scroll-mt-/)
    assert.ok(text(body).includes(s.eyebrow), `${s.id}: eyebrow missing`)
    assert.ok(text(body).includes(s.body), `${s.id}: body missing`)
    const points = pointsOf(s)
    assert.ok(points.length >= 2 && points.length <= 4, `${s.id}: ${points.length} points`)
    const h3s = [...body.matchAll(/<h3[^>]*>([\s\S]*?)<\/h3>/g)].map((m) => text(m[1]))
    for (const p of points) {
      assert.ok(h3s.includes(p.title), `${s.id}: point "${p.title}" is not an h3`)
      assert.ok(text(body).includes(p.line), `${s.id}: line for "${p.title}" missing`)
    }
    from = at
  }
})

test('every section pairs a picture from the app with 1 to 3 panels from the club’s dashboard, each labelled', () => {
  for (const s of clubSections) {
    assert.equal(s.layout, 'paired', `${s.id}: not a pairing`)
    if (s.layout !== 'paired') continue
    assert.notEqual(s.main.kind, 'panel', `${s.id}: the app picture leads`)
    assert.ok(s.panels.length >= 1 && s.panels.length <= 3, `${s.id}: ${s.panels.length} panels`)
    const at = html.indexOf(`<section aria-labelledby="${s.id}"`)
    const body = html.slice(at, html.indexOf('</section>', at))
    for (const p of s.panels) {
      assert.equal(p.kind, 'panel')
      assert.ok(p.label.trim().length > 0, `${s.id}: a panel with no label`)
      assert.ok(text(body).includes(p.label), `${s.id}: label "${p.label}" missing`)
      assert.ok(text(body).includes(p.from ?? 'From your club’s dashboard'), `${s.id}: panel "${p.label}" not marked with the dashboard it comes from`)
      assert.match(text(body), /From your club’s dashboard/, `${s.id}: panels not marked as the dashboard`)
    }
  }
})

test('a dashboard panel scrolls sideways rather than shrinking past readable', () => {
  const regions = [...html.matchAll(/<div[^>]*role="region"[^>]*>/g)].map((m) => m[0])
  const panels = clubSections.flatMap((s) => (s.layout === 'paired' ? s.panels : []))
  assert.equal(regions.length, panels.length, 'each panel sits in its own region')
  for (const r of regions) {
    assert.match(r, /overflow-x-auto/)
    assert.match(r, /tabindex="0"/, 'keyboard users can scroll it')
    assert.match(r, /aria-label="[^"]+"/)
  }
  for (const p of panels) {
    const img = [...html.matchAll(/<img[^>]*>/g)].map((m) => decode(m[0])).find((t) => t.includes(encodeURIComponent(p.src)))
    assert.ok(img, `${p.src} is not on the page`)
    assert.match(img, /min-width:\s*\d+px/, `${p.src}: no minimum width, so it would shrink to mush`)
  }
})

test('neighbouring sections never share a layout and side', () => {
  const key = (s: (typeof clubSections)[number]) => ('side' in s ? `${s.layout}-${s.side}` : s.layout)
  for (let i = 1; i < clubSections.length; i++) {
    assert.notEqual(key(clubSections[i]), key(clubSections[i - 1]), `${clubSections[i - 1].id} and ${clubSections[i].id}`)
  }
})

test('every picture is a club file that exists at its stated size, at most 400 KB, with alt text, shown once', () => {
  const srcs = clubPictures().map((p) => p.src)
  assert.equal(new Set(srcs).size, srcs.length, 'a picture is used twice')
  for (const p of clubPictures()) {
    assert.match(p.src, /^\/shots\/club\//, `${p.src} is not a club picture`)
    assert.ok(existsSync(fileOf(p.src)), `missing ${p.src}`)
    assert.deepEqual(imageSize(fileOf(p.src)), [p.width, p.height], p.src)
    assert.ok(statSync(fileOf(p.src)).size <= 400 * 1024, `${p.src} is over 400 KB`)
    assert.ok(p.alt.trim().length >= 12, `alt too short for ${p.src}`)
  }
  for (const s of clubSections) for (const p of picturesOf(s)) if (p.kind === 'panel') assert.match(p.src, /^\/shots\/club\/dashboard\//, p.src)
})

test('no club picture is on the home page, /golfers or /coaches, by path or by bytes', () => {
  const others = [heroPhone, todayPhones.golfer, todayPhones.coach, ...homePictures(), ...golferPictures(), ...coachPictures()]
  const srcs = new Set(others.map((p) => p.src))
  const hashes = new Map(others.map((p) => [hash(p.src), p.src]))
  for (const { src } of clubPictures()) {
    assert.ok(!srcs.has(src), `${src} is also on another page`)
    assert.ok(!hashes.has(hash(src)), `${src} is the same picture as ${hashes.get(hash(src))}`)
  }
})

test('every picture is on the page, lazy, with its alt text, size and sizes', () => {
  const imgs = [...html.matchAll(/<img[^>]*>/g)].map((m) => decode(m[0]))
  for (const p of clubPictures()) {
    const tag = imgs.find((t) => t.includes(encodeURIComponent(p.src)))
    assert.ok(tag, `${p.src} is not on the page`)
    assert.ok(tag.includes(`alt="${p.alt}"`), `${p.src}: alt`)
    assert.ok(tag.includes(`width="${p.width}"`) && tag.includes(`height="${p.height}"`), `${p.src}: width/height`)
    assert.match(tag, /loading="lazy"/, `${p.src}: not lazy`)
    assert.match(tag, /sizes="[^"]+"/, `${p.src}: no sizes`)
  }
})

test('the copy names no club: the pictures carry the crests', () => {
  const copy = clubSections
    .flatMap((s) => [s.eyebrow, s.title, s.body, ...pointsOf(s).flatMap((p) => [p.title, p.line]), ...(s.layout === 'paired' ? s.panels.map((p) => p.label) : [])])
    .join(' ')
  assert.doesNotMatch(copy, /Karen|Muthaiga|Royal Nairobi|Limuru|Eldoret|Mombasa/)
})

test('after the last section: where it all comes from, then the golfers link, then the closing sign-up', () => {
  const last = html.indexOf(`<section aria-labelledby="${clubSections.at(-1)!.id}"`)
  const source = html.indexOf('<section aria-labelledby="where-it-comes-from"')
  assert.ok(source > last, 'no "where it comes from" section after the last feature')
  const body = html.slice(source, html.indexOf('</section>', source))
  assert.match(text(body), /Where it comes from\./)
  for (const { app, dashboard } of clubSources) {
    assert.ok(text(body).includes(app), `${app} missing`)
    assert.ok(text(body).includes(dashboard), `${dashboard} missing`)
  }
  const link = html.search(/<a[^>]*href="\/golfers"[^>]*>See ScoreCaddie for golfers/)
  const closing = html.indexOf('name="source" value="clubs-closing"')
  assert.ok(source < link && link < closing, 'the order is not source note, golfers link, closing sign-up')
})

test('the sign-up sources are kept as they are', () => {
  for (const source of ['clubs-hero', 'clubs-closing']) {
    const fd = new FormData()
    fd.set('email', 'ann@example.com')
    fd.set('source', source)
    const r = parseSignup(fd)
    assert.equal(r.kind === 'ok' && r.row.source, source)
  }
})

test('the footer’s Explore column, the home page’s club section and the sitemap link to /clubs', () => {
  const footer = renderToStaticMarkup(createElement(SiteFooter))
  const explore = footer.slice(footer.indexOf('id="footer-explore"'))
  assert.match(explore, /href="\/clubs"[^>]*>For club members</)
  const home = renderToStaticMarkup(createElement(Home))
  const club = home.slice(home.indexOf('<section aria-labelledby="club"'))
  assert.match(club.slice(0, club.indexOf('</section>')), /href="\/clubs"/)
  assert.ok(sitemap().some((e) => e.url.endsWith('/clubs/')))
})

test('reciprocal play: the club page’s partners over the terms, your club’s OK on a pass, and the partner’s check-in', () => {
  const s = clubSections.find((x) => x.id === 'reciprocal')!
  assert.equal(s.eyebrow, 'Reciprocal play')
  assert.equal(s.layout, 'paired')
  if (s.layout !== 'paired') return
  assert.equal(s.main.src, '/shots/club/cards/reciprocal-clubs.png')
  assert.deepEqual(
    s.panels.map((p) => p.src),
    ['/shots/club/dashboard/reciprocal-terms.png', '/shots/club/dashboard/reciprocal-requests.png', '/shots/club/dashboard/reciprocal-checkin.png'],
  )
  // Terms are set by each club for the other's members, and the check-in happens at the partner: only the requests are your club's own page.
  assert.deepEqual(
    s.panels.map((p) => p.from ?? 'From your club’s dashboard'),
    ['From each club’s dashboard', 'From your club’s dashboard', 'From the partner club’s dashboard'],
  )
  const sources = clubSources.map((x) => `${x.app} / ${x.dashboard}`)
  assert.ok(sources.includes('Reciprocal clubs / Reciprocal › Partners'), sources.join(', '))
  assert.ok(sources.includes('Pass approvals / Reciprocal › Requests'), sources.join(', '))
})
