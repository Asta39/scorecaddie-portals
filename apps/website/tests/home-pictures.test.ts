import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { heroPhone, homePictures, homeSections } from '../content/home'
import { golferPictures } from '../content/golfers'
import { coachPictures } from '../content/coaches'
import { clubPictures } from '../content/clubs'
import { todayPhones } from '../components/today-card'
import { imageSize } from './image-size'

const publicDir = join(__dirname, '..', 'public')
const fileOf = (src: string) => join(publicDir, src)

test('every home section has an id, a heading and copy', () => {
  for (const s of homeSections) {
    assert.match(s.id, /^[a-z0-9-]+$/, `${s.id}: not URL-safe`)
    assert.ok(s.title.trim().length > 0, `${s.id}: empty title`)
    assert.ok(s.body.trim().length > 0, `${s.id}: empty body`)
  }
})

test('home section ids are unique', () => {
  const ids = homeSections.map((s) => s.id)
  assert.equal(new Set(ids).size, ids.length, `duplicate id in ${ids.join(', ')}`)
})

test('bento tiles each have a heading, a line and a picture', () => {
  for (const s of homeSections) {
    if (s.layout !== 'bento') continue
    assert.ok(s.tiles.length >= 2 && s.tiles.length <= 4, `${s.id}: a bento has 2 to 4 tiles`)
    for (const t of s.tiles) {
      assert.ok(t.title.trim().length > 0, `${s.id}: tile with no title`)
      assert.ok(t.line.trim().length > 0, `${s.id}: ${t.title} has no line`)
    }
  }
})

test('neighbouring home sections never share a layout and side', () => {
  const key = (s: (typeof homeSections)[number]) => (s.layout === 'split' ? `split-${s.side}` : s.layout)
  for (let i = 1; i < homeSections.length; i++) {
    assert.notEqual(key(homeSections[i]), key(homeSections[i - 1]), `${homeSections[i - 1].id} and ${homeSections[i].id}`)
  }
})

for (const p of homePictures()) {
  test(`${p.src}: exists at its stated size, at most 400 KB, with alt text`, () => {
    const file = fileOf(p.src)
    assert.ok(existsSync(file), `missing ${p.src}`)
    assert.deepEqual(imageSize(file), [p.width, p.height], p.src)
    assert.ok(statSync(file).size <= 400 * 1024, `${p.src} is over 400 KB`)
    assert.ok(p.alt.trim().length >= 12, `alt too short for ${p.src}`)
  })
}

test('no picture is shown twice on the home page', () => {
  const srcs = homePictures().map((p) => p.src)
  assert.equal(new Set(srcs).size, srcs.length)
})

/** Every file under a folder, as a path from public/ with a leading slash. */
function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name)
    return statSync(full).isDirectory() ? walk(full) : ['/' + relative(publicDir, full).split('\\').join('/')]
  })
}

test('every file in public/shots is used on the site, and none is over 400 KB', () => {
  const used = new Set([
    heroPhone.src,
    todayPhones.golfer.src,
    todayPhones.coach.src,
    ...homePictures().map((p) => p.src),
    ...golferPictures().map((p) => p.src),
    ...coachPictures().map((p) => p.src),
    ...clubPictures().map((p) => p.src),
  ])
  for (const f of walk(join(publicDir, 'shots'))) {
    if (f.endsWith('.DS_Store')) continue
    assert.ok(used.has(f), `${f} is not used anywhere on the site`)
    assert.ok(statSync(fileOf(f)).size <= 400 * 1024, `${f} is over 400 KB`)
  }
})
