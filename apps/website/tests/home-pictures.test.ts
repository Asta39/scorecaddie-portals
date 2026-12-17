import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { coachTiles, golferTiles } from '../content/home'
import { imageSize } from './image-size'

for (const tile of [...golferTiles, ...coachTiles]) {
  test(`${tile.title}: picture exists at its stated size, with alt text`, () => {
    const file = join(__dirname, '..', 'public', tile.image)
    assert.ok(existsSync(file), `missing ${tile.image}`)
    assert.deepEqual(imageSize(file), [tile.width, tile.height], tile.image)
    assert.ok(tile.alt.trim().length > 20, `alt for ${tile.image}`)
  })
}
