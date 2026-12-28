import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { TodayCard, todayPhones, todaySky } from '../components/today-card'
import { imageSize } from './image-size'

const publicDir = join(__dirname, '..', 'public')
const html = renderToStaticMarkup(createElement(TodayCard))

for (const [role, phone] of Object.entries(todayPhones)) {
  test(`${role} phone: ${phone.src} exists at its stated size, at most 250 KB, with alt text`, () => {
    const file = join(publicDir, phone.src)
    assert.ok(existsSync(file), `missing ${phone.src}`)
    assert.deepEqual(imageSize(file), [phone.width, phone.height], phone.src)
    assert.ok(statSync(file).size <= 250 * 1024, `${phone.src} is over 250 KB`)
    assert.ok(phone.alt.trim().length >= 12, `alt for ${phone.src}`)
  })
}

test('the sky and its grain tile exist, each at most 300 KB', () => {
  for (const src of [todaySky.src, todaySky.grain]) {
    const file = join(publicDir, src)
    assert.ok(existsSync(file), `missing ${src}`)
    assert.ok(statSync(file).size <= 300 * 1024, `${src} is over 300 KB`)
  }
})

test('the card is one section named by its only h2', () => {
  assert.equal(html.match(/<h2[\s>]/g)?.length, 1)
  assert.match(html, /<section aria-labelledby="today-card-title"/)
  assert.match(html, /<h2 id="today-card-title"[^>]*>Everything starts on Today\.<\/h2>/)
})

test('golfer on the left, coach on the right, both lazy with their alt text', () => {
  const imgs = [...html.matchAll(/<img[^>]*>/g)].map((m) => m[0])
  const phones = imgs.filter((tag) => /alt="An iPhone/.test(tag))
  assert.equal(phones.length, 2)
  assert.ok(phones[0].includes(encodeURIComponent(todayPhones.golfer.src)), phones[0])
  assert.ok(phones[1].includes(encodeURIComponent(todayPhones.coach.src)), phones[1])
  for (const tag of phones) assert.match(tag, /loading="lazy"/)
  // The sky is decoration: empty alt, so screen readers skip it.
  assert.ok(imgs.some((tag) => tag.includes(encodeURIComponent(todaySky.src)) && /alt=""/.test(tag)))
})
