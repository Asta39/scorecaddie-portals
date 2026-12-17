import { test } from 'node:test'
import assert from 'node:assert/strict'
import robots from '../app/robots'
import sitemap from '../app/sitemap'
import { metadataBase, robotsMeta, siteUrl } from '../lib/site'

function withEnv<T>(vars: Record<string, string | undefined>, fn: () => T): T {
  const before = Object.fromEntries(Object.keys(vars).map((k) => [k, process.env[k]]))
  const set = (v: Record<string, string | undefined>) => {
    for (const [k, val] of Object.entries(v)) {
      if (val === undefined) delete process.env[k]
      else process.env[k] = val
    }
  }
  set(vars)
  try {
    return fn()
  } finally {
    set(before)
  }
}

const PAGES = 'https://asta39.github.io/scorecaddie-portals'

test('NEXT_PUBLIC_NOINDEX=1 turns robots.txt into "disallow everything"', () => {
  const r = withEnv({ NEXT_PUBLIC_NOINDEX: '1', SITE_URL: PAGES }, robots)
  assert.deepEqual(r.rules, { userAgent: '*', disallow: '/' })
  assert.equal(r.sitemap, undefined)
})

test('without it robots.txt allows everything and points at the sitemap', () => {
  const r = withEnv({ NEXT_PUBLIC_NOINDEX: undefined, SITE_URL: undefined }, robots)
  assert.deepEqual(r.rules, { userAgent: '*', allow: '/' })
  assert.equal(r.sitemap, 'https://scorecaddie.app/sitemap.xml')
})

test('the page metadata says noindex, nofollow only when NEXT_PUBLIC_NOINDEX=1', () => {
  assert.deepEqual(withEnv({ NEXT_PUBLIC_NOINDEX: '1' }, robotsMeta), { index: false, follow: false })
  assert.equal(withEnv({ NEXT_PUBLIC_NOINDEX: undefined }, robotsMeta), undefined)
  assert.equal(withEnv({ NEXT_PUBLIC_NOINDEX: '0' }, robotsMeta), undefined)
})

test('SITE_URL sets the base for the sitemap, without a doubled slash', () => {
  assert.equal(withEnv({ SITE_URL: undefined }, siteUrl), 'https://scorecaddie.app')
  assert.equal(withEnv({ SITE_URL: `${PAGES}/` }, siteUrl), PAGES)
  const urls = withEnv({ SITE_URL: PAGES }, sitemap).map((e) => e.url)
  assert.deepEqual(urls, [`${PAGES}/`, `${PAGES}/golfers/`, `${PAGES}/coaches/`, `${PAGES}/clubs/`, `${PAGES}/privacy/`])
})

test('robots.txt and the sitemap are static under export', async () => {
  for (const m of [await import('../app/robots'), await import('../app/sitemap')]) {
    assert.equal((m as { dynamic?: string }).dynamic, 'force-static')
  }
})

test('metadataBase leaves out the base path, since Next already puts it in front of file images (og image, icons)', () => {
  const pages = { SITE_URL: PAGES, NEXT_PUBLIC_BASE_PATH: '/scorecaddie-portals' }
  assert.equal(withEnv(pages, metadataBase).href, 'https://asta39.github.io/')
  const ogPath = '/scorecaddie-portals/opengraph-image.jpg'
  assert.equal(new URL(ogPath, withEnv(pages, metadataBase)).href, `${PAGES}/opengraph-image.jpg`)
  assert.equal(withEnv({ SITE_URL: undefined, NEXT_PUBLIC_BASE_PATH: undefined }, metadataBase).href, 'https://scorecaddie.app/')
  // A SITE_URL with some other path keeps it.
  assert.equal(withEnv({ SITE_URL: 'https://x.test/preview', NEXT_PUBLIC_BASE_PATH: undefined }, metadataBase).href, 'https://x.test/preview')
})
