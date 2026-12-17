import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import nextConfig, { basePathFrom } from '../next.config'
import { normalizeBasePath, withBase } from '../lib/base-path'
import imageLoader from '../lib/image-loader'

const root = join(__dirname, '..')

/** Runs fn with NEXT_PUBLIC_BASE_PATH set, then puts it back. */
function underBase<T>(base: string | undefined, fn: () => T): T {
  const before = process.env.NEXT_PUBLIC_BASE_PATH
  if (base === undefined) delete process.env.NEXT_PUBLIC_BASE_PATH
  else process.env.NEXT_PUBLIC_BASE_PATH = base
  try {
    return fn()
  } finally {
    if (before === undefined) delete process.env.NEXT_PUBLIC_BASE_PATH
    else process.env.NEXT_PUBLIC_BASE_PATH = before
  }
}

test('the site builds as a static export with trailing slashes', () => {
  assert.equal(nextConfig.output, 'export')
  assert.equal(nextConfig.trailingSlash, true)
})

test('basePath comes from NEXT_PUBLIC_BASE_PATH and defaults to empty, so local dev stays at /', () => {
  assert.equal(basePathFrom({}), '')
  assert.equal(basePathFrom({ NEXT_PUBLIC_BASE_PATH: '' }), '')
  assert.equal(basePathFrom({ NEXT_PUBLIC_BASE_PATH: '/' }), '')
  assert.equal(basePathFrom({ NEXT_PUBLIC_BASE_PATH: '/scorecaddie-portals' }), '/scorecaddie-portals')
  assert.equal(basePathFrom({ NEXT_PUBLIC_BASE_PATH: 'scorecaddie-portals/' }), '/scorecaddie-portals')
  assert.equal(nextConfig.basePath, basePathFrom(process.env))
})

test('next/image goes through a custom loader file that exists', () => {
  assert.equal(nextConfig.images?.loader, 'custom')
  const file = nextConfig.images?.loaderFile
  assert.ok(file, 'no loaderFile')
  assert.ok(existsSync(join(root, file)), `${file} is missing`)
})

test('withBase prefixes root-relative paths once and leaves everything else alone', () => {
  assert.equal(normalizeBasePath(undefined), '')
  assert.equal(withBase('/photos/a.jpg', '/scorecaddie-portals'), '/scorecaddie-portals/photos/a.jpg')
  assert.equal(withBase('/scorecaddie-portals/photos/a.jpg', '/scorecaddie-portals'), '/scorecaddie-portals/photos/a.jpg')
  assert.equal(withBase('/photos/a.jpg', ''), '/photos/a.jpg')
  for (const other of ['https://x.test/a.jpg', '//cdn.test/a.jpg', 'data:image/png;base64,AA', '#main', 'mailto:a@b.co', 'a.jpg']) {
    assert.equal(withBase(other, '/scorecaddie-portals'), other)
  }
  assert.equal(underBase('/scorecaddie-portals', () => withBase('/shots/x.webp')), '/scorecaddie-portals/shots/x.webp')
  assert.equal(underBase(undefined, () => withBase('/shots/x.webp')), '/shots/x.webp')
})

test('the image loader adds the base path and a width query', () => {
  assert.equal(
    underBase('/scorecaddie-portals', () => imageLoader({ src: '/shots/home/golfer-today.webp', width: 640, quality: 75 })),
    '/scorecaddie-portals/shots/home/golfer-today.webp?w=640',
  )
  assert.equal(underBase(undefined, () => imageLoader({ src: '/photos/home-hero.jpg', width: 1080 })), '/photos/home-hero.jpg?w=1080')
})

test('the footer and Today card grain backgrounds follow the base path', async () => {
  const { SiteFooter } = await import('../components/site-footer')
  const { TodayCard } = await import('../components/today-card')
  for (const C of [SiteFooter, TodayCard]) {
    const html = underBase('/scorecaddie-portals', () => renderToStaticMarkup(createElement(C)))
    assert.match(html, /url\(\/scorecaddie-portals\/photos\/today-sky-grain\.png\)/, C.name)
    assert.doesNotMatch(html, /url\(\/photos\//, C.name)
  }
})

test('no raw root-relative asset or link escapes the base path', () => {
  const files = ['app', 'components'].flatMap((dir) =>
    readdirSync(join(root, dir), { recursive: true, encoding: 'utf8' })
      .filter((f) => /\.(tsx?|css)$/.test(f))
      .map((f) => ({ file: `${dir}/${f}`, text: readFileSync(join(root, dir, f), 'utf8') })),
  )
  for (const { file, text } of files) {
    // url(/…), url('/…') or url(${something other than withBase(…)})
    assert.doesNotMatch(text, /url\(\s*['"]?\//, `${file}: a url() not wrapped in withBase`)
    assert.doesNotMatch(text, /url\(\$\{(?!withBase\()/, `${file}: a url() not wrapped in withBase`)
    // Plain elements that next/link and next/image don't rewrite
    assert.doesNotMatch(text, /<(img|source|video|audio)\b/, `${file}: a plain media element (use next/image or withBase)`)
    assert.doesNotMatch(text, /<a\b[^>]*\bhref=["'{`]+\//, `${file}: a plain <a> to a site path (use next/link)`)
  }
})
