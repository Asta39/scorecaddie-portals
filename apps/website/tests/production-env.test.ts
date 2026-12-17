import { test } from 'node:test'
import assert from 'node:assert/strict'
import { assertProductionEnv, missingProductionEnv } from '../next.config'

const ALL = {
  NEXT_PUBLIC_SUPABASE_URL: 'https://example.supabase.co',
  SUPABASE_SERVICE_ROLE_KEY: 'dummy-key-value',
  NEXT_PUBLIC_CONTACT_EMAIL: 'hello@example.com',
}

test('local and preview builds need no env', () => {
  assert.deepEqual(missingProductionEnv({}), [])
  assert.deepEqual(missingProductionEnv({ VERCEL_ENV: 'preview' }), [])
  assert.deepEqual(missingProductionEnv({ VERCEL_ENV: 'development' }), [])
})

test('a production build names every missing variable', () => {
  assert.deepEqual(missingProductionEnv({ VERCEL_ENV: 'production' }), [
    'NEXT_PUBLIC_SUPABASE_URL',
    'SUPABASE_SERVICE_ROLE_KEY',
    'NEXT_PUBLIC_CONTACT_EMAIL',
  ])
  assert.deepEqual(missingProductionEnv({ VERCEL_ENV: 'production', ...ALL, NEXT_PUBLIC_CONTACT_EMAIL: '  ' }), [
    'NEXT_PUBLIC_CONTACT_EMAIL',
  ])
  assert.deepEqual(missingProductionEnv({ VERCEL_ENV: 'production', ...ALL }), [])
})

test('the production check throws with the names, never the values', () => {
  assert.throws(
    () => assertProductionEnv({ VERCEL_ENV: 'production', ...ALL, SUPABASE_SERVICE_ROLE_KEY: '' }),
    (e: Error) => e.message.includes('SUPABASE_SERVICE_ROLE_KEY') && !e.message.includes('example.supabase.co'),
  )
  assert.doesNotThrow(() => assertProductionEnv({ VERCEL_ENV: 'production', ...ALL }))
  assert.doesNotThrow(() => assertProductionEnv({}))
})
