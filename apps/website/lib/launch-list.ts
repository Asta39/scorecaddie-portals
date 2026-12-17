import type { InsertResult, SignupRow } from './signup'

/** Supabase's REST route for public.join_launch_list(p_email, p_role, p_source). */
export const RPC_PATH = '/rest/v1/rpc/join_launch_list'

export type LaunchListEnv = { url?: string; anonKey?: string }

/** The project URL and public (anon) key, inlined into the browser bundle at build time. */
export const buildEnv: LaunchListEnv = {
  url: process.env.NEXT_PUBLIC_SUPABASE_URL,
  anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
}

/**
 * The insert step for handleSignup, run in the browser: one POST to join_launch_list with the anon key.
 * The function, not the table, is all the anon key can reach; it validates the email again (SQLSTATE
 * 22023 when it's bad) and ignores duplicates. A failed reply comes back as { error: { code } } and a
 * network failure or missing setting throws; handleSignup turns either into a friendly message.
 */
export function launchListInsert(
  env: LaunchListEnv = buildEnv,
  fetchImpl: typeof fetch = (...args) => fetch(...args),
): (row: SignupRow) => Promise<InsertResult> {
  return async (row) => {
    const url = env.url?.trim().replace(/\/+$/, '')
    const key = env.anonKey?.trim()
    if (!url || !key) {
      const missing = [!url && 'NEXT_PUBLIC_SUPABASE_URL', !key && 'NEXT_PUBLIC_SUPABASE_ANON_KEY'].filter(Boolean)
      // Names only, never values.
      throw new Error(`Missing at build time: ${missing.join(', ')}`)
    }
    const res = await fetchImpl(`${url}${RPC_PATH}`, {
      method: 'POST',
      headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_email: row.email, p_role: row.role, p_source: row.source }),
    })
    if (res.ok) return { error: null }
    let code: string | undefined
    try {
      const body: unknown = await res.json()
      if (body && typeof body === 'object' && typeof (body as { code?: unknown }).code === 'string') code = (body as { code: string }).code
    } catch {
      // Not JSON (a proxy's error page, say): no code.
    }
    return { error: { code: code ?? `HTTP ${res.status}` } }
  }
}
