import { test } from 'node:test'
import assert from 'node:assert/strict'
import { handleSignup, parseSignup, type InsertResult, type SignupRow } from '../lib/signup'

const INVALID = "That email doesn't look right. Check it and try again."
const PROBLEM = 'Something went wrong. Please try again in a minute.'

function form(fields: Record<string, string>): FormData {
  const fd = new FormData()
  for (const [k, v] of Object.entries(fields)) fd.set(k, v)
  return fd
}

function recorder(result: InsertResult = { error: null }) {
  const rows: SignupRow[] = []
  const insert = async (row: SignupRow) => {
    rows.push(row)
    return result
  }
  return { rows, insert }
}

test('trims and lowercases the email', async () => {
  const r = recorder()
  const state = await handleSignup(form({ email: ' Ann@Mail.COM ', source: 'home-hero' }), r.insert)
  assert.deepEqual(state, { status: 'done' })
  assert.equal(r.rows[0].email, 'ann@mail.com')
})

test('rejects malformed or too long email', async () => {
  const long = 'a'.repeat(246) + '@mail.com' // 255 chars, one over the limit
  for (const email of ['ann', 'ann@', 'a@b', '', long]) {
    const r = recorder()
    const state = await handleSignup(form({ email }), r.insert)
    assert.deepEqual(state, { status: 'error', message: INVALID }, email)
    assert.equal(r.rows.length, 0)
  }
})

test('role is optional and must be known', () => {
  const role = (v: string) => {
    const p = parseSignup(form({ email: 'ann@mail.com', role: v }))
    assert.equal(p.kind, 'ok')
    return p.kind === 'ok' ? p.row.role : undefined
  }
  assert.equal(role(''), null)
  assert.equal(role('coach'), 'coach')
  assert.equal(role('admin'), null)
})

test('source defaults to "unknown" and is capped at 40 chars', () => {
  const a = parseSignup(form({ email: 'ann@mail.com' }))
  assert.equal(a.kind === 'ok' && a.row.source, 'unknown')
  const b = parseSignup(form({ email: 'ann@mail.com', source: 'x'.repeat(60) }))
  assert.equal(b.kind === 'ok' && b.row.source.length, 40)
})

test('honeypot is accepted silently', async () => {
  const r = recorder()
  const state = await handleSignup(form({ email: 'ann@mail.com', hp_field: 'x' }), r.insert)
  assert.deepEqual(state, { status: 'done' })
  assert.equal(r.rows.length, 0)
})

test('an autofilled company field is not taken for a bot', () => {
  const p = parseSignup(form({ email: 'ann@mail.com', company: 'Karen Country Club' }))
  assert.equal(p.kind, 'ok')
})

test('duplicate in any case still thanks', async () => {
  const r = recorder({ error: { code: '23505' } })
  const state = await handleSignup(form({ email: 'ANN@mail.com' }), r.insert)
  assert.deepEqual(state, { status: 'done' })
})

test('insert failure shows a friendly error', async () => {
  const r = recorder({ error: { code: 'XX000' } })
  const state = await handleSignup(form({ email: 'ann@mail.com' }), r.insert)
  assert.deepEqual(state, { status: 'error', message: PROBLEM })
})

test('insert that throws shows a friendly error', async () => {
  const state = await handleSignup(form({ email: 'ann@mail.com' }), async () => {
    throw new Error('network down')
  })
  assert.deepEqual(state, { status: 'error', message: PROBLEM })
})

test('missing env shows a friendly error', async () => {
  const state = await handleSignup(form({ email: 'ann@mail.com' }), async () => {
    throw new Error('[ScoreCaddie] Missing Supabase env vars: SUPABASE_SERVICE_ROLE_KEY')
  })
  assert.equal(state.status, 'error')
  assert.ok(state.status === 'error' && !state.message.includes('Supabase'))
})

test('a throw logs its message for the server log, never the page', async () => {
  const logged: unknown[][] = []
  const original = console.error
  console.error = (...args: unknown[]) => void logged.push(args)
  try {
    const state = await handleSignup(form({ email: 'ann@mail.com' }), async () => {
      throw new Error('[ScoreCaddie] Missing Supabase env vars: SUPABASE_SERVICE_ROLE_KEY')
    })
    assert.deepEqual(state, { status: 'error', message: PROBLEM })
  } finally {
    console.error = original
  }
  const line = logged.map((a) => a.join(' ')).join('\n')
  assert.match(line, /Missing Supabase env vars: SUPABASE_SERVICE_ROLE_KEY/)
  assert.doesNotMatch(line, /\n\s+at /, 'no stack trace')
})
