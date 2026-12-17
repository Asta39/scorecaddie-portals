import { test } from 'node:test'
import assert from 'node:assert/strict'
import { assertProductionEnv, missingProductionEnv } from '../next.config'

const ALL = {
  NEXT_PUBLIC_SUPABASE_URL: 'https://example.supabase.co',
  NEXT_PUBLIC_SUPABASE_ANON_KEY: 'dummy-anon-key-value',
}

test('local builds need no env, and Vercel is no longer the trigger', () => {
  assert.deepEqual(missingProductionEnv({}), [])
  assert.deepEqual(missingProductionEnv({ VERCEL_ENV: 'production' }), [])
  assert.deepEqual(missingProductionEnv({ GITHUB_ACTIONS: 'false' }), [])
})

test('a GitHub Actions build names every missing variable', () => {
  assert.deepEqual(missingProductionEnv({ GITHUB_ACTIONS: 'true' }), ['NEXT_PUBLIC_SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_ANON_KEY'])
  assert.deepEqual(missingProductionEnv({ GITHUB_ACTIONS: 'true', ...ALL, NEXT_PUBLIC_SUPABASE_ANON_KEY: '  ' }), [
    'NEXT_PUBLIC_SUPABASE_ANON_KEY',
  ])
  assert.deepEqual(missingProductionEnv({ GITHUB_ACTIONS: 'true', ...ALL }), [])
})

test('the contact email is not required (still undecided)', () => {
  assert.deepEqual(missingProductionEnv({ GITHUB_ACTIONS: 'true', ...ALL, NEXT_PUBLIC_CONTACT_EMAIL: '' }), [])
})

test('the service-role key is never asked for: it must not reach a browser build', () => {
  assert.ok(!missingProductionEnv({ GITHUB_ACTIONS: 'true' }).includes('SUPABASE_SERVICE_ROLE_KEY'))
})

test('the check throws with the names, never the values', () => {
  assert.throws(
    () => assertProductionEnv({ GITHUB_ACTIONS: 'true', ...ALL, NEXT_PUBLIC_SUPABASE_URL: '' }),
    (e: Error) =>
      e.message.includes('NEXT_PUBLIC_SUPABASE_URL') &&
      !e.message.includes('example.supabase.co') &&
      !e.message.includes('dummy-anon-key-value'),
  )
  assert.doesNotThrow(() => assertProductionEnv({ GITHUB_ACTIONS: 'true', ...ALL }))
  assert.doesNotThrow(() => assertProductionEnv({}))
})
