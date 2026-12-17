import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const css = readFileSync(join(__dirname, '../app/globals.css'), 'utf8')
const layout = readFileSync(join(__dirname, '../app/layout.tsx'), 'utf8')

/** Every selector that turns smooth scrolling on. */
function smoothSelectors(source: string): string[] {
  const out: string[] = []
  const plain = source.replace(/\/\*[\s\S]*?\*\//g, '')
  for (const m of plain.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    // The selector is what follows the last at-rule statement (`@tailwind …;`).
    if (/scroll-behavior\s*:\s*smooth/.test(m[2])) out.push(m[1].split(';').pop()!.trim())
  }
  return out
}

test('a link to a section lands on it: the page is not smooth-scrolled before the visitor clicks', () => {
  // A plain `html { scroll-behavior: smooth }` animates the jump to #money on
  // load from the top of the page, and stalls where frames are throttled.
  const selectors = smoothSelectors(css)
  assert.ok(selectors.length > 0, 'in-page links should still scroll smoothly')
  for (const s of selectors) assert.equal(s, 'html:focus-within', `smooth scrolling on "${s}"`)
})

test('moving to another page starts at its top without a long smooth scroll', () => {
  // Next 16 only turns smooth scrolling off for route changes when asked to.
  assert.match(layout, /<html[^>]*data-scroll-behavior="smooth"/)
})
