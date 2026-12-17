import { z } from 'zod'
import { HONEYPOT } from './honeypot'

export type SignupRole = 'golfer' | 'coach' | 'caddie' | 'club'
export type SignupState = { status: 'idle' } | { status: 'done' } | { status: 'error'; message: string }
export type SignupRow = { email: string; role: SignupRole | null; source: string }
export type InsertResult = { error: null } | { error: { code?: string } }

export const INVALID_EMAIL = "That email doesn't look right. Check it and try again."
export const SERVER_PROBLEM = 'Something went wrong. Please try again in a minute.'

const ROLES: readonly SignupRole[] = ['golfer', 'coach', 'caddie', 'club']
const emailSchema = z.string().trim().toLowerCase().max(254).email()
/** Postgres unique_violation: the address is already on the list. */
const DUPLICATE = '23505'
/** invalid_parameter_value: join_launch_list turned the email down. */
const BAD_EMAIL = '22023'

const text = (fd: FormData, key: string) => {
  const v = fd.get(key)
  return typeof v === 'string' ? v : ''
}

export function parseSignup(
  fd: FormData,
): { kind: 'bot' } | { kind: 'invalid'; message: string } | { kind: 'ok'; row: SignupRow } {
  if (text(fd, HONEYPOT).trim() !== '') return { kind: 'bot' }
  const email = emailSchema.safeParse(text(fd, 'email'))
  if (!email.success) return { kind: 'invalid', message: INVALID_EMAIL }
  const role = text(fd, 'role') as SignupRole
  const source = text(fd, 'source').trim().slice(0, 40) || 'unknown'
  return { kind: 'ok', row: { email: email.data, role: ROLES.includes(role) ? role : null, source } }
}

export async function handleSignup(
  fd: FormData,
  insert: (row: SignupRow) => Promise<InsertResult>,
): Promise<SignupState> {
  const parsed = parseSignup(fd)
  if (parsed.kind === 'bot') return { status: 'done' }
  if (parsed.kind === 'invalid') return { status: 'error', message: parsed.message }
  try {
    const { error } = await insert(parsed.row)
    if (error?.code === BAD_EMAIL) return { status: 'error', message: INVALID_EMAIL }
    if (error && error.code !== DUPLICATE) {
      console.error('[signup] insert failed', error.code ?? 'no code')
      return { status: 'error', message: SERVER_PROBLEM }
    }
    return { status: 'done' }
  } catch (e) {
    // The message only (e.g. which env variable names are missing, or 'Failed to fetch'), never the stack.
    // It goes to the browser console; the visitor sees SERVER_PROBLEM.
    console.error('[signup] insert threw', e instanceof Error ? `${e.name}: ${e.message}`.slice(0, 300) : 'unknown')
    return { status: 'error', message: SERVER_PROBLEM }
  }
}
