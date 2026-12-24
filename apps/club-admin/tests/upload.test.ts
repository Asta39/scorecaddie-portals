import { test } from 'node:test'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import {
  firstBytes, imagePath, isImageKind, isMenuPdfPath, isPdf, MAX_IMAGE_BYTES, menuPdfPath, RejectedFile, sniffImageType,
} from '../lib/upload/file-checks'
import { handleMenuPdf } from '../lib/upload/handle-menu-pdf'
import { handleUpload, type UploadDeps } from '../lib/upload/handle-upload'
import { reencodeImage } from '../lib/upload/reencode'

const CLUB = 'c1000000-0000-4000-8000-000000000001'
const OTHER = 'c2000000-0000-4000-8000-000000000002'
const text = (s: string) => new Uint8Array(Buffer.from(s, 'latin1'))
const picture = (width = 40, height = 20) => sharp({ create: { width, height, channels: 3, background: '#3a7d44' } })
const gpsPhoto = () => picture().jpeg().withExif({
  IFD0: { Make: 'TestCam' },
  IFD3: { GPSLatitudeRef: 'S', GPSLatitude: '1/1 17/1 0/1', GPSLongitudeRef: 'E', GPSLongitude: '36/1 49/1 0/1' },
}).toBuffer()
const NOT_IMAGES = [
  '<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"><script>alert(1)</script></svg>',
  '<?xml version="1.0"?><svg/>', '<!DOCTYPE html><script>alert(1)</script>', '%PDF-1.7', 'GIF89a', 'MZ', '',
]

test('reads the real type from the bytes', async () => {
  assert.equal(sniffImageType(await picture().jpeg().toBuffer()), 'jpeg')
  assert.equal(sniffImageType(await picture().png().toBuffer()), 'png')
  assert.equal(sniffImageType(await picture().webp().toBuffer()), 'webp')
  assert.equal(sniffImageType(text('\0\0\0\x18ftypheic\0\0')), 'heic')
  for (const bad of NOT_IMAGES) assert.equal(sniffImageType(text(bad)), null, bad)
})

test('a menu must start like a PDF, whatever it is called', async () => {
  assert.ok(isPdf(await firstBytes(new File([text('%PDF-1.4 ...')], 'x.txt'))))
  assert.ok(!isPdf(await firstBytes(new File(['<html>'], 'menu.pdf', { type: 'application/pdf' }))))
})

test('names are random, in the club folder, and use nothing from the file', () => {
  assert.match(imagePath('poster', CLUB), new RegExp(`^${CLUB}/posters/[0-9a-f-]{36}\\.jpg$`))
  assert.match(imagePath('caddie-photo', CLUB), new RegExp(`^${CLUB}/[0-9a-f-]{36}\\.jpg$`))
  assert.match(menuPdfPath(CLUB), new RegExp(`^${CLUB}/[0-9a-f-]{36}\\.pdf$`))
  assert.notEqual(menuPdfPath(CLUB), menuPdfPath(CLUB))
  assert.throws(() => imagePath('poster', `../${CLUB}`))
  assert.ok(!isImageKind('toString') && !isImageKind('menu'))
})

test('re-encoding drops EXIF, GPS and anything hidden after the picture', async () => {
  const photo = Buffer.concat([await gpsPhoto(), Buffer.from('<script>alert(1)</script>')])
  assert.ok((await sharp(photo).metadata()).exif, 'the fixture has EXIF')
  const out = await reencodeImage(photo, 'poster')
  const meta = await sharp(out).metadata()
  assert.equal(meta.format, 'jpeg')
  assert.equal(meta.exif, undefined)
  assert.ok(!out.includes('TestCam') && !out.includes('script'))
})

test('re-encoding turns photos upright, shrinks them and handles PNG and WebP', async () => {
  const sideways = await picture(40, 20).jpeg().withMetadata({ orientation: 6 }).toBuffer()
  const upright = await sharp(await reencodeImage(sideways, 'poster')).metadata()
  assert.deepEqual([upright.width, upright.height], [20, 40])
  const big = await sharp(await reencodeImage(await picture(3000, 1500).png().toBuffer(), 'caddie-photo')).metadata()
  assert.deepEqual([big.format, big.width, big.height], ['jpeg', 1200, 600])
  assert.equal(sniffImageType(await reencodeImage(await picture().webp().toBuffer(), 'poster')), 'jpeg')
})

test('re-encoding refuses SVG and other files, damaged images and oversized ones', async () => {
  for (const bad of NOT_IMAGES) await assert.rejects(reencodeImage(text(bad), 'poster'), RejectedFile, bad)
  const png = await picture().png().toBuffer()
  await assert.rejects(reencodeImage(png.subarray(0, 20), 'poster'), RejectedFile)
  await assert.rejects(reencodeImage(new Uint8Array(MAX_IMAGE_BYTES + 1), 'poster'), (e: RejectedFile) => e.status === 413)
  const bomb = await sharp({ create: { width: 9000, height: 9000, channels: 3, background: '#000' } }).png().toBuffer()
  assert.ok(bomb.length < MAX_IMAGE_BYTES)
  await assert.rejects(reencodeImage(bomb, 'poster'), RejectedFile)
})

// ── The route ──────────────────────────────────────────────────────────────

function setup(user: string | null = 'admin') {
  const stored: { bucket: string; path: string; jpeg: Buffer }[] = []
  const deps: UploadDeps = {
    userId: async () => user,
    administers: async (userId, clubId) => userId === 'admin' && clubId === CLUB,
    store: async (bucket, path, jpeg) => {
      stored.push({ bucket, path, jpeg })
      return `https://storage.test/${bucket}/${path}`
    },
  }
  const post = (query: string, body: Uint8Array, type = 'image/jpeg') =>
    handleUpload(new Request(`https://club.test/api/club/upload?${query}`, {
      method: 'POST', headers: { 'Content-Type': type }, body: new Blob([new Uint8Array(body)]),
    }), deps)
  return { stored, post }
}

test('stores a cleaned photo for the admin of the club', async () => {
  const { stored, post } = setup()
  const res = await post(`kind=poster&club=${CLUB}`, await gpsPhoto())
  assert.equal(res.status, 200)
  assert.equal(stored.length, 1)
  assert.equal(stored[0].bucket, 'club-assets')
  assert.equal((await res.json()).url, `https://storage.test/club-assets/${stored[0].path}`)
  assert.equal((await sharp(stored[0].jpeg).metadata()).exif, undefined)
})

test('refuses strangers, other clubs, unknown kinds and files that are not images', async () => {
  const photo = await gpsPhoto()
  const status = async (user: string | null, query: string, body: Uint8Array, type?: string) => {
    const { stored, post } = setup(user)
    const res = await post(query, body, type)
    assert.equal(stored.length, 0, 'nothing is stored')
    return res.status
  }
  assert.equal(await status(null, `kind=poster&club=${CLUB}`, photo), 401)
  assert.equal(await status('golfer', `kind=poster&club=${CLUB}`, photo), 403)
  assert.equal(await status('admin', `kind=poster&club=${OTHER}`, photo), 403)
  assert.equal(await status('admin', 'kind=poster', photo), 403)
  assert.equal(await status('admin', `kind=logo&club=${CLUB}`, photo), 400)
  assert.equal(await status('admin', `kind=poster&club=${CLUB}`, photo, 'text/plain'), 415)
  for (const bad of NOT_IMAGES) assert.equal(await status('admin', `kind=poster&club=${CLUB}`, text(bad)), 415, bad)
  assert.equal(await status('admin', `kind=poster&club=${CLUB}`, new Uint8Array(MAX_IMAGE_BYTES + 1)), 413)
})

// ── Menu PDFs ──────────────────────────────────────────────────────────────

test('a menu path must be one we made for the same club', () => {
  assert.ok(isMenuPdfPath(menuPdfPath(CLUB), CLUB))
  for (const bad of [menuPdfPath(OTHER), `${CLUB}/menu.pdf`, `${CLUB}/../${menuPdfPath(OTHER)}`, `${CLUB}/a/${OTHER}.pdf`, `${CLUB}/${OTHER}.html`, CLUB, '']) {
    assert.ok(!isMenuPdfPath(bad, CLUB), bad)
  }
})

test('lists a stored menu only if the file really is a PDF', async () => {
  const run = async (o: { user?: string | null; club?: string; path?: string; stored?: string | null; type?: string } = {}) => {
    const removed: string[] = []
    const added: { clubId: string; path: string; name: string }[] = []
    const path = o.path ?? menuPdfPath(CLUB)
    const res = await handleMenuPdf(new Request('https://club.test/api/club/menu-pdf', {
      method: 'POST',
      headers: { 'Content-Type': o.type ?? 'application/json' },
      body: JSON.stringify({ club: o.club ?? CLUB, path, name: ' Wine list ' }),
    }), {
      userId: async () => (o.user === undefined ? 'admin' : o.user),
      administers: async (u, c) => u === 'admin' && c === CLUB,
      readStart: async () => (o.stored === null ? null : text(o.stored ?? '%PDF-1.7')),
      remove: async (p) => { removed.push(p) },
      addMenu: async (m) => { added.push(m) },
    })
    return { status: res.status, removed, added, path }
  }
  const good = await run()
  assert.equal(good.status, 200)
  assert.deepEqual(good.added, [{ clubId: CLUB, path: good.path, name: 'Wine list' }])
  assert.deepEqual(good.removed, [])

  const fake = await run({ stored: '<html><script>' })
  assert.deepEqual([fake.status, fake.added, fake.removed], [415, [], [fake.path]])

  // Never touches a file the caller has no say over.
  for (const [o, status] of [
    [{ user: null }, 401], [{ user: 'golfer' }, 403], [{ club: OTHER }, 403],
    [{ path: menuPdfPath(OTHER), stored: '<html>' }, 400], [{ stored: null }, 404], [{ type: 'text/plain' }, 415],
  ] as const) {
    const r = await run(o)
    assert.deepEqual([r.status, r.added, r.removed], [status, [], []], JSON.stringify(o))
  }
})
