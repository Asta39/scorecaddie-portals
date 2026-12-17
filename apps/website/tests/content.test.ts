import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { join } from 'node:path'
import { golferPictures, golferSections } from '../content/golfers'
import { coachChapters } from '../content/coaches'
import { homePictures } from '../content/home'
import { picturesOf } from '../content/types'
import { imageSize } from './image-size'

/* /coaches is still built from chapters; /golfers from feature sections (tests/golfers-page.test.ts renders it). */
const pages = { coaches: coachChapters }
const coachShots = coachChapters.flatMap((c) => c.shots)
const allShots = [...golferPictures(), ...coachShots]
const fileOf = (src: string) => join(__dirname, '..', 'public', src)

test('every picture exists and has alt text', () => {
  for (const shot of allShots) {
    assert.ok(existsSync(fileOf(shot.src)), `missing ${shot.src}`)
    assert.ok(shot.alt.trim().length >= 12, `alt too short for ${shot.src}`)
  }
  for (const shot of coachShots) assert.ok(shot.caption.trim().length > 0, `empty caption for ${shot.src}`)
})

test('chapter ids are unique and URL-safe', () => {
  for (const [page, chapters] of Object.entries(pages)) {
    const ids = chapters.map((c) => c.id)
    for (const id of ids) assert.match(id, /^[a-z0-9-]+$/, `${page}: ${id}`)
    assert.equal(new Set(ids).size, ids.length, `${page}: duplicate chapter id`)
  }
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

test('every chapter has a title, a body and pictures', () => {
  for (const chapter of coachChapters) {
    assert.ok(chapter.title.trim().length > 0, `${chapter.id}: empty title`)
    assert.ok(chapter.body.trim().length > 0, `${chapter.id}: empty body`)
    assert.ok(chapter.shots.length > 0, `${chapter.id}: no pictures`)
  }
})

test('each chapter layout gets the pictures it is built for', () => {
  for (const chapter of coachChapters) {
    const { id, layout, shots } = chapter
    const kinds = shots.map((s) => s.kind)
    if (layout === 'row') {
      assert.ok(shots.length >= 3 && shots.length <= 4, `${id}: a row has 3 or 4 screens`)
      assert.ok(kinds.every((k) => k === 'screen'), `${id}: a row is whole screens`)
    }
    if (layout === 'pair') assert.equal(shots.length, 2, `${id}: a pair is two pictures`)
    if (layout === 'feature') {
      assert.equal(kinds[0], 'screen', `${id}: a feature leads with a screen`)
      assert.ok(shots.length >= 2 && kinds.slice(1).every((k) => k === 'card'), `${id}: cards beside the lead`)
    }
    if (layout === 'mosaic') assert.ok(shots.length >= 4 && kinds.includes('card') && kinds.includes('screen'), `${id}: a mosaic mixes 4+ screens and cards`)
  }
})

test('neighbouring chapters never share a layout', () => {
  for (const [page, chapters] of Object.entries(pages)) {
    for (let i = 1; i < chapters.length; i++) {
      assert.notEqual(chapters[i].layout, chapters[i - 1].layout, `${page}: ${chapters[i - 1].id} and ${chapters[i].id}`)
    }
  }
})

test('each golfer section gets the pictures its layout is built for', () => {
  for (const s of golferSections) {
    const pictures = picturesOf(s)
    assert.ok(pictures.length >= 2, `${s.id}: a section shows at least two pictures`)
    if (s.layout === 'split') {
      assert.equal(s.main.kind, 'screen', `${s.id}: a split leads with a whole screen`)
      assert.ok([s.float, ...(s.beside ?? [])].every((p) => !p || p.kind === 'card'), `${s.id}: only cards float over or sit beside the screen`)
      assert.ok(s.points.length >= 2 && s.points.length <= 4, `${s.id}: a split has 2 to 4 points down the side`)
    }
    if (s.layout === 'spotlight') {
      assert.ok(s.pictures.length >= 2 && s.pictures.length <= 3, `${s.id}: a spotlight has 2 or 3 big pictures`)
      assert.ok(s.points.length >= 3 && s.points.length <= 4, `${s.id}: a spec strip has 3 or 4 points`)
    }
    if (s.layout === 'stage') assert.ok(s.items.length >= 2 && s.items.length <= 4, `${s.id}: a stage has 2 to 4 pictures`)
    if (s.layout === 'strip') assert.ok(s.items.length >= 3 && s.items.length <= 6, `${s.id}: a strip has 3 to 6 pictures`)
    if (s.layout === 'bento') assert.ok(s.tiles.length >= 2 && s.tiles.length <= 4, `${s.id}: a bento has 2 to 4 tiles`)
  }
})

test('no golfer or coach picture is a home-page picture', () => {
  // The home page has its own pictures: neither the same file nor a byte-identical copy of one.
  const hash = (src: string) => createHash('sha256').update(readFileSync(fileOf(src))).digest('hex')
  const home = homePictures()
  const homeSrcs = new Set(home.map((p) => p.src))
  const homeHashes = new Map(home.map((p) => [hash(p.src), p.src]))
  for (const { src } of allShots) {
    assert.ok(!homeSrcs.has(src), `${src} is on the home page`)
    assert.ok(!homeHashes.has(hash(src)), `${src} is the same picture as ${homeHashes.get(hash(src))} on the home page`)
  }
})
