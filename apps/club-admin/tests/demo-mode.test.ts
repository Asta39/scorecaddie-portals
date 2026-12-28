import { test, afterEach } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { demoModeEnabled, getDemoMode } from '../lib/demo/mode'

const saved = { NODE_ENV: process.env.NODE_ENV, FLAG: process.env.NEXT_PUBLIC_CLUB_ADMIN_DEMO }
const env = process.env as Record<string, string | undefined>

afterEach(() => {
  env.NODE_ENV = saved.NODE_ENV
  env.NEXT_PUBLIC_CLUB_ADMIN_DEMO = saved.FLAG
})

test('production ignores the flag', () => {
  assert.equal(demoModeEnabled({ NODE_ENV: 'production', NEXT_PUBLIC_CLUB_ADMIN_DEMO: '1' }), false)
})

test('a production process ignores the flag', () => {
  env.NODE_ENV = 'production'
  env.NEXT_PUBLIC_CLUB_ADMIN_DEMO = '1'
  assert.equal(getDemoMode(), false)
})

test('off without the flag', () => {
  assert.equal(demoModeEnabled({ NODE_ENV: 'development' }), false)
  assert.equal(demoModeEnabled({ NODE_ENV: 'development', NEXT_PUBLIC_CLUB_ADMIN_DEMO: '' }), false)
  assert.equal(demoModeEnabled({ NODE_ENV: 'development', NEXT_PUBLIC_CLUB_ADMIN_DEMO: '0' }), false)
  assert.equal(demoModeEnabled({ NODE_ENV: 'development', NEXT_PUBLIC_CLUB_ADMIN_DEMO: 'true' }), false)
})

test('off unless NODE_ENV is development, even with the flag', () => {
  assert.equal(demoModeEnabled({ NEXT_PUBLIC_CLUB_ADMIN_DEMO: '1' }), false)
  assert.equal(demoModeEnabled({ NODE_ENV: 'test', NEXT_PUBLIC_CLUB_ADMIN_DEMO: '1' }), false)
})

test('on in development with the flag', () => {
  assert.equal(demoModeEnabled({ NODE_ENV: 'development', NEXT_PUBLIC_CLUB_ADMIN_DEMO: '1' }), true)
  env.NODE_ENV = 'development'
  env.NEXT_PUBLIC_CLUB_ADMIN_DEMO = '1'
  assert.equal(getDemoMode(), true)
})

// The bypass stays in one place: only the two Supabase client factories may
// import the fake client; the only other callers of the gate are proxy.ts and
// lib/upload/client.ts (image uploads go to a route, not through the client).
// Each of them checks NODE_ENV inline too, so production bundles drop the
// demo code entirely.
test('only the client factories use the demo client, and only behind the gate', () => {
  const root = join(__dirname, '..')
  const files: string[] = []
  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      if (['node_modules', '.next', 'tests'].includes(name)) continue
      const path = join(dir, name)
      if (statSync(path).isDirectory()) walk(path)
      else if (/\.(ts|tsx)$/.test(name)) files.push(path)
    }
  }
  walk(root)

  const rel = (p: string) => relative(root, p)
  const usingClient = files.filter(f => /lib\/demo\/client['"]/.test(readFileSync(f, 'utf8'))).map(rel).sort()
  assert.deepEqual(usingClient, ['lib/supabase-client.ts', 'lib/supabase.ts'])

  const usingGate = files
    .filter(f => !rel(f).startsWith('lib/demo/'))
    .filter(f => /getDemoMode\(\)/.test(readFileSync(f, 'utf8')))
    .map(rel)
    .sort()
  assert.deepEqual(usingGate, ['lib/supabase-client.ts', 'lib/supabase.ts', 'lib/upload/client.ts', 'proxy.ts'])

  for (const f of usingGate) {
    assert.match(
      readFileSync(join(root, f), 'utf8'),
      /process\.env\.NODE_ENV !== 'production' && getDemoMode\(\)/,
      `${f} must check NODE_ENV inline before getDemoMode()`,
    )
  }
})
