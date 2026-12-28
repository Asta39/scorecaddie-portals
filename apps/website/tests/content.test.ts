import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { join } from 'node:path'
import { golferPictures, golferSections } from '../content/golfers'
import { coachPictures, coachSections } from '../content/coaches'
import { clubPictures, clubSections } from '../content/clubs'
import { heroPhone, homePictures } from '../content/home'
import { todayPhones } from '../components/today-card'
import { picturesOf } from '../content/types'
import { imageSize } from './image-size'

/* /golfers, /coaches and /clubs are built from feature sections (tests/golfers-page.test.ts, coaches-page.test.ts and clubs-page.test.ts render them). */
const pages = { golfers: golferSections, coaches: coachSections, clubs: clubSections }
const allShots = [...golferPictures(), ...coachPictures(), ...clubPictures()]
const fileOf = (src: string) => join(__dirname, '..', 'public', src)

test('every picture exists and has alt text', () => {
  for (const shot of allShots) {
    assert.ok(existsSync(fileOf(shot.src)), `missing ${shot.src}`)
    assert.ok(shot.alt.trim().length >= 12, `alt too short for ${shot.src}`)
  }
})

test('each page’s pictures come from its own folder', () => {
  for (const p of golferPictures()) assert.match(p.src, /^\/shots\/player\//, p.src)
  for (const p of coachPictures()) assert.match(p.src, /^\/shots\/coach\//, p.src)
  for (const p of clubPictures()) assert.match(p.src, /^\/shots\/club\//, p.src)
})

test('no screen appears twice', () => {
  const seen = new Set<string>()
  for (const { src } of allShots) {
    assert.ok(!seen.has(src), `${src} is used twice`)
    seen.add(src)
  }
})

test('width and height match the file', () => {
  for (const shot of allShots) {
    assert.deepEqual(imageSize(fileOf(shot.src)), [shot.width, shot.height], shot.src)
  }
})

test('each section gets the pictures its layout is built for', () => {
  for (const [page, sections] of Object.entries(pages)) {
    for (const s of sections) {
      const id = `${page}#${s.id}`
      const pictures = picturesOf(s)
      // A split may show one screen alone; every other layout shows at least two pictures.
      assert.ok(pictures.length >= (s.layout === 'split' ? 1 : 2), `${id}: too few pictures`)
      if (s.layout === 'split') {
        assert.equal(s.main.kind, 'screen', `${id}: a split leads with a whole screen`)
        assert.ok([s.float, ...(s.beside ?? [])].every((p) => !p || p.kind === 'card'), `${id}: only cards float over or sit beside the screen`)
        assert.ok(s.points.length >= 2 && s.points.length <= 4, `${id}: a split has 2 to 4 points down the side`)
      }
      if (s.layout === 'spotlight') {
        assert.ok(s.pictures.length >= 2 && s.pictures.length <= 3, `${id}: a spotlight has 2 or 3 big pictures`)
        assert.ok(s.points.length >= 3 && s.points.length <= 4, `${id}: a spec strip has 3 or 4 points`)
      }
      if (s.layout === 'stage') assert.ok(s.items.length >= 2 && s.items.length <= 4, `${id}: a stage has 2 to 4 pictures`)
      if (s.layout === 'strip') assert.ok(s.items.length >= 3 && s.items.length <= 6, `${id}: a strip has 3 to 6 pictures`)
      if (s.layout === 'bento') assert.ok(s.tiles.length >= 2 && s.tiles.length <= 4, `${id}: a bento has 2 to 4 tiles`)
    }
  }
})

test('no golfer, coach or club picture is a home-page picture', () => {
  // The home page has its own pictures (the hero iPhone and the sky card's phones included): neither the same file nor a byte-identical copy.
  const hash = (src: string) => createHash('sha256').update(readFileSync(fileOf(src))).digest('hex')
  const home = [heroPhone, todayPhones.golfer, todayPhones.coach, ...homePictures()]
  const homeSrcs = new Set(home.map((p) => p.src))
  const homeHashes = new Map(home.map((p) => [hash(p.src), p.src]))
  for (const { src } of allShots) {
    assert.ok(!homeSrcs.has(src), `${src} is on the home page`)
    assert.ok(!homeHashes.has(hash(src)), `${src} is the same picture as ${homeHashes.get(hash(src))} on the home page`)
  }
})

test('no picture is on both /golfers and /coaches, by path or by bytes', () => {
  const hash = (src: string) => createHash('sha256').update(readFileSync(fileOf(src))).digest('hex')
  const golfer = new Map(golferPictures().map((p) => [hash(p.src), p.src]))
  for (const { src } of coachPictures()) assert.ok(!golfer.has(hash(src)), `${src} is the same picture as ${golfer.get(hash(src))} on /golfers`)
})

test('no picture is on /clubs and /golfers or /coaches, by path or by bytes', () => {
  const hash = (src: string) => createHash('sha256').update(readFileSync(fileOf(src))).digest('hex')
  const others = new Map([...golferPictures(), ...coachPictures()].map((p) => [hash(p.src), p.src]))
  for (const { src } of clubPictures()) assert.ok(!others.has(hash(src)), `${src} is the same picture as ${others.get(hash(src))}`)
})
