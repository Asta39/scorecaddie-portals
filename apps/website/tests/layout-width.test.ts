import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import config from '../tailwind.config'

const root = join(__dirname, '..')
const sources = ['app', 'components'].flatMap((dir) =>
  readdirSync(join(root, dir), { recursive: true, encoding: 'utf8' })
    .filter((f) => f.endsWith('.tsx'))
    .map((f) => ({ file: `${dir}/${f}`, text: readFileSync(join(root, dir, f), 'utf8') })),
)

test('on big screens the content runs out to the sides: no 1120px page cap left', () => {
  const maxWidth = (config.theme?.extend as { maxWidth?: Record<string, string> } | undefined)?.maxWidth ?? {}
  assert.equal(maxWidth.site, undefined, 'tailwind still defines max-w-site')
  for (const { file, text } of sources) {
    assert.doesNotMatch(text, /max-w-site/, `${file} still caps the page width`)
    assert.doesNotMatch(text, /\(min-width: 1120px\) 1080px/, `${file} still tells the browser the page tops out at 1080px`)
  }
})

test('every page-wide container keeps the shared side gutter, so nothing touches the glass', () => {
  const css = readFileSync(join(root, 'app/globals.css'), 'utf8')
  assert.match(css, /--gutter:\s*20px/, 'phones keep a 20px gutter')
  assert.match(css, /--gutter:\s*(4[0-9]|5[0-9])px/, 'wide screens get a wider gutter')
  for (const f of ['components/home-section.tsx', 'components/today-card.tsx', 'components/site-footer.tsx', 'components/closing-signup.tsx', 'components/role-page.tsx', 'components/photo-hero.tsx', 'components/feature-page.tsx', 'components/feature-section.tsx']) {
    assert.match(sources.find((s) => s.file === f)!.text, /px-gutter/, `${f} has no gutter`)
  }
})
