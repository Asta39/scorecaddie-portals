import { test } from 'node:test'
import assert from 'node:assert/strict'
import { handleSignup, parseSignup, type InsertResult, type SignupRow } from '../lib/signup'
import { launchListInsert, RPC_PATH } from '../lib/launch-list'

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
    throw new Error('[ScoreCaddie] Missing Supabase env vars: NEXT_PUBLIC_SUPABASE_ANON_KEY')
  })
  assert.equal(state.status, 'error')
  assert.ok(state.status === 'error' && !state.message.includes('Supabase'))
})

test('a throw logs its message to the console, never the page', async () => {
  const logged: unknown[][] = []
  const original = console.error
  console.error = (...args: unknown[]) => void logged.push(args)
  try {
    const state = await handleSignup(form({ email: 'ann@mail.com' }), async () => {
      throw new Error('[ScoreCaddie] Missing Supabase env vars: NEXT_PUBLIC_SUPABASE_ANON_KEY')
    })
    assert.deepEqual(state, { status: 'error', message: PROBLEM })
  } finally {
    console.error = original
  }
  const line = logged.map((a) => a.join(' ')).join('\n')
  assert.match(line, /Missing Supabase env vars: NEXT_PUBLIC_SUPABASE_ANON_KEY/)
  assert.doesNotMatch(line, /\n\s+at /, 'no stack trace')
})

// ---- The browser path: the form posts straight to Supabase's join_launch_list function. ----


type Call = { url: string; init: RequestInit }

/** A stand-in for fetch: records each call and answers with `reply` (or throws it, if it's an Error). */
function fakeFetch(reply: { status: number; body?: unknown } | Error = { status: 204 }) {
  const calls: Call[] = []
  const fetchImpl = (async (url: string | URL | Request, init?: RequestInit) => {
    calls.push({ url: String(url), init: init ?? {} })
    if (reply instanceof Error) throw reply
    const text = reply.body === undefined ? '' : typeof reply.body === 'string' ? reply.body : JSON.stringify(reply.body)
    return new Response(reply.status === 204 ? null : text, { status: reply.status })
  }) as typeof fetch
  return { calls, fetchImpl }
}

const ENV = { url: 'https://stub.example.test', anonKey: 'anon-key-for-tests' }

async function submit(fields: Record<string, string>, reply?: Parameters<typeof fakeFetch>[0], env: { url?: string; anonKey?: string } = ENV) {
  const f = fakeFetch(reply)
  const original = console.error
  const logged: string[] = []
  console.error = (...args: unknown[]) => void logged.push(args.join(' '))
  try {
    const state = await handleSignup(form(fields), launchListInsert(env, f.fetchImpl))
    return { state, calls: f.calls, logged: logged.join('\n') }
  } finally {
    console.error = original
  }
}

test('posts to the join_launch_list function with the anon key and the row as p_ arguments', async () => {
  const { state, calls } = await submit({ email: ' Ann@Mail.COM ', role: 'coach', source: 'home-hero' })
  assert.deepEqual(state, { status: 'done' })
  assert.equal(calls.length, 1)
  assert.equal(RPC_PATH, '/rest/v1/rpc/join_launch_list')
  assert.equal(calls[0].url, 'https://stub.example.test/rest/v1/rpc/join_launch_list')
  assert.equal(calls[0].init.method, 'POST')
  const headers = new Headers(calls[0].init.headers)
  assert.equal(headers.get('apikey'), 'anon-key-for-tests')
  assert.equal(headers.get('authorization'), 'Bearer anon-key-for-tests')
  assert.equal(headers.get('content-type'), 'application/json')
  assert.deepEqual(JSON.parse(String(calls[0].init.body)), { p_email: 'ann@mail.com', p_role: 'coach', p_source: 'home-hero' })
})

test('no role is sent as null, and a trailing slash on the project URL is not doubled', async () => {
  const { calls } = await submit({ email: 'ann@mail.com' }, { status: 204 }, { ...ENV, url: 'https://stub.example.test/' })
  assert.equal(calls[0].url, 'https://stub.example.test/rest/v1/rpc/join_launch_list')
  assert.deepEqual(JSON.parse(String(calls[0].init.body)), { p_email: 'ann@mail.com', p_role: null, p_source: 'unknown' })
})

test('any 2xx reply is a success', async () => {
  for (const status of [200, 204]) {
    const { state } = await submit({ email: 'ann@mail.com' }, { status, body: status === 200 ? '' : undefined })
    assert.deepEqual(state, { status: 'done' }, String(status))
  }
})

test('a 22023 reply (the function rejected the email) shows the invalid-email message', async () => {
  const { state } = await submit({ email: 'ann@mail.com' }, { status: 400, body: { code: '22023', message: 'invalid email' } })
  assert.deepEqual(state, { status: 'error', message: INVALID })
})

test('any other failed reply shows the friendly error', async () => {
  for (const reply of [
    { status: 500, body: { code: 'XX000', message: 'boom' } },
    { status: 400, body: { code: '42883', message: 'function does not exist' } },
    { status: 401, body: { message: 'Invalid API key' } },
    { status: 502, body: '<html>Bad gateway</html>' },
  ]) {
    const { state } = await submit({ email: 'ann@mail.com' }, reply)
    assert.deepEqual(state, { status: 'error', message: PROBLEM }, JSON.stringify(reply))
  }
})

test('a network error shows the friendly error', async () => {
  const { state, calls } = await submit({ email: 'ann@mail.com' }, new TypeError('Failed to fetch'))
  assert.equal(calls.length, 1)
  assert.deepEqual(state, { status: 'error', message: PROBLEM })
})

test('the honeypot thanks the bot and sends nothing', async () => {
  const { state, calls } = await submit({ email: 'ann@mail.com', hp_field: 'x' })
  assert.deepEqual(state, { status: 'done' })
  assert.equal(calls.length, 0)
})

test('a malformed email is caught before anything is sent', async () => {
  const { state, calls } = await submit({ email: 'ann@' })
  assert.deepEqual(state, { status: 'error', message: INVALID })
  assert.equal(calls.length, 0)
})

test('missing Supabase settings at build time show the friendly error, send nothing and name only the variables', async () => {
  for (const env of [{}, { url: ENV.url }, { anonKey: ENV.anonKey }, { url: ' ', anonKey: ' ' }]) {
    const { state, calls, logged } = await submit({ email: 'ann@mail.com' }, undefined, env)
    assert.deepEqual(state, { status: 'error', message: PROBLEM }, JSON.stringify(env))
    assert.equal(calls.length, 0)
    assert.match(logged, /NEXT_PUBLIC_SUPABASE_(URL|ANON_KEY)/)
    assert.doesNotMatch(logged, /anon-key-for-tests|stub\.example\.test/)
  }
})

test('the form submits from the browser: no server action is left', async () => {
  const { existsSync, readFileSync } = await import('node:fs')
  const { join } = await import('node:path')
  const root = join(__dirname, '..')
  assert.equal(existsSync(join(root, 'app/actions.ts')), false, 'app/actions.ts still exists')
  const formSource = readFileSync(join(root, 'components/signup-form.tsx'), 'utf8')
  assert.doesNotMatch(formSource, /@\/app\/actions/)
  assert.match(formSource, /launch-list/)
  assert.doesNotMatch(readFileSync(join(root, 'package.json'), 'utf8'), /@scorecaddie\/shared/)
})
