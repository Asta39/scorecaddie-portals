import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { golferChapters } from '../content/golfers'
import { coachChapters } from '../content/coaches'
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

// TODO(Task 9): the captures fill every chapter's shots; until then a chapter may be text only.
test('a chapter with no shots yet is allowed, but still has a title and body', () => {
  for (const chapter of [...golferChapters, ...coachChapters]) {
    assert.ok(Array.isArray(chapter.shots), `${chapter.id}: shots must be an array`)
    assert.ok(chapter.title.trim().length > 0, `${chapter.id}: empty title`)
    assert.ok(chapter.body.trim().length > 0, `${chapter.id}: empty body`)
  }
})
