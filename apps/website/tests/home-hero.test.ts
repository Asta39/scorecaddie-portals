import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import Home from '../app/page'
import { heroPhone } from '../content/home'
import { imageSize } from './image-size'

const html = renderToStaticMarkup(createElement(Home))
const publicDir = join(__dirname, '..', 'public')

test('the home page has exactly one #get-notified, and it is the closing panel', () => {
  assert.equal(html.match(/id="get-notified"/g)?.length, 1)
  const panel = html.match(/<section id="get-notified"[^>]*>([\s\S]*?)<\/section>/)
  assert.ok(panel, '#get-notified is not a section')
  assert.match(panel[1], /Be first on the tee\./)
  assert.match(panel[1], /<form/)
})

test('the hero has no sign-up form: title, lead, the coming-soon label and the iPhone', () => {
  const hero = html.slice(html.indexOf('<h1'), html.indexOf('Everything starts on Today.'))
  assert.doesNotMatch(hero, /<form/)
  assert.match(hero, /Coming soon to iPhone and Android/)
  const img = hero.match(/<img[^>]*alt="An iPhone showing[^"]*"[^>]*>/)?.[0]
  assert.ok(img, 'hero iPhone missing')
  assert.ok(img.includes(encodeURIComponent(heroPhone.src)), img)
  assert.match(img, /fetchPriority="high"/i)
  assert.match(img, /loading="eager"/)
})

for (const phone of [heroPhone]) {
  test(`${phone.src}: exists at its stated size, at most 250 KB, with alt text`, () => {
    const file = join(publicDir, phone.src)
    assert.ok(existsSync(file), `missing ${phone.src}`)
    assert.deepEqual(imageSize(file), [phone.width, phone.height])
    assert.ok(statSync(file).size <= 250 * 1024, `${phone.src} is over 250 KB`)
    assert.ok(phone.alt.includes('Handicap Index 12.3'), 'alt says what the screen shows')
  })
}

test('the sky card comes straight after the hero, before anything else', () => {
  const heroEnd = html.indexOf('Coming soon to iPhone and Android')
  const card = html.indexOf('Everything starts on Today.')
  assert.ok(card > heroEnd, 'the Today card is missing or above the hero')
  const between = html.slice(heroEnd, card)
  assert.equal(between.match(/<section/g)?.length, 1, 'another section sits between the hero and the Today card')
})

test('the closing sign-up is plain text and form on the white page, no green card', () => {
  const closing = html.slice(html.indexOf('id="get-notified"'))
  const section = closing.slice(0, closing.indexOf('</section>'))
  assert.match(section, /Be first on the tee\./)
  assert.doesNotMatch(section, /bg-panel-green|rounded-tile/, 'the sign-up still sits in a card')
  assert.doesNotMatch(section, /text-white\/\d+|bg-white\/20/, 'white-on-green text and chips would vanish on the white page')
  assert.match(section, /bg-brand text-white/, 'the button is the brand green one for the page')
})
