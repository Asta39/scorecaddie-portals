import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { coachTiles, golferTiles } from '../content/home'

/** Width and height from a PNG or WebP header. */
function size(file: string): [number, number] {
  const b = readFileSync(file)
  if (b.toString('ascii', 1, 4) === 'PNG') return [b.readUInt32BE(16), b.readUInt32BE(20)]
  if (b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') {
    const chunk = b.toString('ascii', 12, 16)
    if (chunk === 'VP8X') return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1]
    if (chunk === 'VP8L') {
      const bits = b.readUInt32LE(21)
      return [(bits & 0x3fff) + 1, ((bits >> 14) & 0x3fff) + 1]
    }
    return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff]
  }
  throw new Error(`not a PNG or WebP: ${file}`)
}

for (const tile of [...golferTiles, ...coachTiles]) {
  test(`${tile.title}: picture exists at its stated size, with alt text`, () => {
    const file = join(__dirname, '..', 'public', tile.image)
    assert.ok(existsSync(file), `missing ${tile.image}`)
    assert.deepEqual(size(file), [tile.width, tile.height], tile.image)
    assert.ok(tile.alt.trim().length > 20, `alt for ${tile.image}`)
  })
}
