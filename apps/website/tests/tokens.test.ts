import { test } from 'node:test'
import assert from 'node:assert/strict'
import { colors, tones, wash, type Tone } from '../lib/tokens'
import { secondaryText } from '../lib/tone-classes'

test('tones match the app FoTone gradients', () => {
  assert.deepEqual(tones.green, ['#7FD14A', '#2E7D1F'])
  assert.deepEqual(tones.teal, ['#45C6DC', '#178EA4'])
  assert.equal(Object.keys(tones).length, 6)
})

/** WCAG relative luminance contrast between two #RRGGBB colours. */
function contrast(a: string, b: string) {
  const lum = (hex: string) => {
    const [r, g, b] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
    })
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

/** A tone's light end at `alpha` over a tile of colour `base`, as #RRGGBB. */
function over(hex: string, alpha: number, base: string) {
  return '#' + [1, 3, 5].map((i) => Math.round(alpha * parseInt(hex.slice(i, i + 2), 16) + (1 - alpha) * parseInt(base.slice(i, i + 2), 16)).toString(16).padStart(2, '0')).join('')
}

test('the page is pure white and cards still stand apart from it', () => {
  assert.equal(colors.page, '#FFFFFF')
  assert.notEqual(colors.card.toUpperCase(), colors.page)
  assert.ok(contrast(colors.card, colors.page) < 1.15, 'cards stay a quiet grey, not a block of colour')
})

test('the line under a tile title meets AA (4.5:1) on every tone wash, where the wash is strongest', () => {
  for (const [tone, [light]] of Object.entries(tones) as [Tone, [string, string]][]) {
    const cls = secondaryText(tone)
    const name = cls.replace(/^text-/, '') as keyof typeof colors
    assert.ok(name in colors, `${cls} is not a colour token`)
    const ratio = contrast(colors[name], over(light, wash.strong, colors.card))
    assert.ok(ratio >= 4.5, `${tone}: ${cls} on the wash is ${ratio.toFixed(2)}:1`)
  }
  assert.ok(contrast(colors[secondaryText().replace(/^text-/, '') as keyof typeof colors], colors.card) >= 4.5)
})

test('eyebrow green meets AA (4.5:1) on white, and its darker twin on every tone wash where the wash is strongest', () => {
  assert.ok(contrast(colors['brand-text'], colors.page) >= 4.5, 'brand-text on white')
  for (const [tone, [light]] of Object.entries(tones) as [Tone, [string, string]][]) {
    const ratio = contrast(colors['brand-text-wash'], over(light, wash.strong, colors.card))
    assert.ok(ratio >= 4.5, `${tone}: brand-text-wash on the wash is ${ratio.toFixed(2)}:1`)
  }
})
