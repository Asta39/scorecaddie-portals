import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { join } from 'node:path'
import { golferChapters } from '../content/golfers'
import { coachChapters } from '../content/coaches'
import { homePictures } from '../content/home'
import { imageSize } from './image-size'

const pages = { golfers: golferChapters, coaches: coachChapters }
const allShots = [...golferChapters, ...coachChapters].flatMap((c) => c.shots)
const fileOf = (src: string) => join(__dirname, '..', 'public', src)

test('every shot exists and has alt text', () => {
  for (const shot of allShots) {
    assert.ok(existsSync(fileOf(shot.src)), `missing ${shot.src}`)
    assert.ok(shot.alt.trim().length >= 12, `alt too short for ${shot.src}`)
    assert.ok(shot.caption.trim().length > 0, `empty caption for ${shot.src}`)
  }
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
  for (const chapter of [...golferChapters, ...coachChapters]) {
    assert.ok(chapter.title.trim().length > 0, `${chapter.id}: empty title`)
    assert.ok(chapter.body.trim().length > 0, `${chapter.id}: empty body`)
    assert.ok(chapter.shots.length > 0, `${chapter.id}: no pictures`)
  }
})

test('each layout gets the pictures it is built for', () => {
  for (const chapter of [...golferChapters, ...coachChapters]) {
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

test('no chapter reuses a picture from the home page', () => {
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
