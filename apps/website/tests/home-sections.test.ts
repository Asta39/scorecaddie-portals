import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import Home from '../app/page'
import { homePictures, homeSections, roleLinks } from '../content/home'

const html = renderToStaticMarkup(createElement(Home))
const decode = (s: string) => s.replace(/&#x27;|&#39;/g, "'").replace(/&amp;/g, '&').replace(/&quot;/g, '"')

test('the page has one h1, the hero’s', () => {
  assert.equal(html.match(/<h1[\s>]/g)?.length, 1)
})

test('headings never skip a level', () => {
  const levels = [...html.matchAll(/<h([1-6])[\s>]/g)].map((m) => Number(m[1]))
  assert.equal(levels[0], 1)
  for (let i = 1; i < levels.length; i++) assert.ok(levels[i] <= levels[i - 1] + 1, `h${levels[i - 1]} then h${levels[i]}`)
})

test('each section renders as a section named by its own h2, in order, after the sky card', () => {
  let from = html.indexOf('Everything starts on Today.')
  assert.ok(from > 0)
  for (const s of homeSections) {
    const at = html.indexOf(`<section aria-labelledby="${s.id}"`, from)
    assert.ok(at > from, `${s.id} missing or out of order`)
    const h2 = html.slice(at).match(new RegExp(`<h2 id="${s.id}"[^>]*>([\\s\\S]*?)</h2>`))
    assert.ok(h2, `${s.id}: no h2 with its id`)
    assert.equal(decode(h2[1].replace(/<[^>]+>/g, '')), s.title)
    assert.ok(decode(html.slice(at)).includes(s.body), `${s.id}: copy missing`)
    from = at
  }
})

test('every home picture is on the page, lazy, with its alt text, size and sizes', () => {
  const imgs = [...html.matchAll(/<img[^>]*>/g)].map((m) => decode(m[0]))
  for (const p of homePictures()) {
    const tag = imgs.find((t) => t.includes(encodeURIComponent(p.src)))
    assert.ok(tag, `${p.src} is not on the page`)
    assert.ok(tag.includes(`alt="${p.alt}"`), `${p.src}: alt`)
    assert.ok(tag.includes(`width="${p.width}"`) && tag.includes(`height="${p.height}"`), `${p.src}: width/height`)
    assert.match(tag, /loading="lazy"/, `${p.src}: not lazy`)
    assert.match(tag, /sizes="[^"]+"/, `${p.src}: no sizes`)
  }
})

test('the role pages are one quiet link each, near the end', () => {
  const closing = html.indexOf('id="get-notified"')
  for (const { href, text } of roleLinks) {
    const at = html.search(new RegExp(`<a[^>]*href="${href}"[^>]*>${text}`))
    assert.ok(at > 0, `no link to ${href}`)
    assert.ok(at > html.indexOf(`aria-labelledby="${homeSections.at(-1)!.id}"`) && at < closing, `${href} link is not between the last section and the sign-up`)
  }
})

test('the page is no longer split by role', () => {
  assert.doesNotMatch(html, />For golfers\.</)
  assert.doesNotMatch(html, />For coaches\.</)
  assert.doesNotMatch(html, /Caddies and clubs too/)
})

test('reciprocal play has its own section, straight after your club: the partner list and the pass', () => {
  const ids = homeSections.map((s) => s.id)
  assert.equal(ids[ids.indexOf('club') + 1], 'reciprocal', `reciprocal does not follow club in ${ids.join(', ')}`)
  const s = homeSections.find((x) => x.id === 'reciprocal')!
  assert.equal(s.eyebrow, 'Reciprocal play')
  assert.equal(s.layout, 'centre')
  if (s.layout !== 'centre') return
  assert.deepEqual(
    s.pictures.map((p) => p.src),
    ['/shots/home/reciprocal-partners.png', '/shots/home/reciprocal-pass.png'],
  )
  assert.match(decode(html), /<h2 id="reciprocal"/)
})

test('the footer’s "The app" column links to the reciprocal section', async () => {
  const { SiteFooter } = await import('../components/site-footer')
  const footer = renderToStaticMarkup(createElement(SiteFooter))
  const app = footer.slice(footer.indexOf('id="footer-app"'), footer.indexOf('id="footer-explore"'))
  assert.match(app, /href="\/#reciprocal"[^>]*>Reciprocal play</)
})
