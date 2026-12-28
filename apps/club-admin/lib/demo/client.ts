/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * A stand-in for the Supabase client in demo mode (see ./mode.ts). It answers
 * the query-builder calls the dashboard makes (select with embeds, filters,
 * order, range, counts, single) from the in-memory fixtures in ./fixtures.ts,
 * and never opens a network connection. Writes succeed and change nothing.
 */
import { DEMO_ADMIN, DEMO_CLUB, getDemoDb, RELATIONS, type DemoDb, type Row } from './fixtures'
import { isReciprocalRpc, reciprocalRpc } from './reciprocal'

type Result = { data: any; error: { message: string; code?: string } | null; count: number | null; status: number; statusText: string }

const ok = (data: any, count: number | null = null): Result => ({ data, error: null, count, status: 200, statusText: 'OK' })

// ── Select strings ─────────────────────────────────────────────────────────

type Field =
  | { kind: 'star' }
  | { kind: 'col'; name: string; alias: string }
  | { kind: 'embed'; table: string; alias: string; inner: boolean; fields: Field[] }

function splitTopLevel(s: string): string[] {
  const parts: string[] = []
  let depth = 0
  let cur = ''
  for (const ch of s) {
    if (ch === '(') depth++
    if (ch === ')') depth--
    if (ch === ',' && depth === 0) {
      parts.push(cur)
      cur = ''
    } else cur += ch
  }
  if (cur.trim()) parts.push(cur)
  return parts.map(p => p.trim()).filter(Boolean)
}

export function parseSelect(select: string): Field[] {
  const s = select.replace(/\s+/g, '')
  return splitTopLevel(s).map((token): Field => {
    if (token === '*') return { kind: 'star' }
    const open = token.indexOf('(')
    if (open >= 0) {
      const head = token.slice(0, open)
      const body = token.slice(open + 1, token.lastIndexOf(')'))
      const [aliasPart, rest] = head.includes(':') ? head.split(':') : [null, head]
      const [table, ...hints] = rest.replace(/"/g, '').split('!')
      return { kind: 'embed', table, alias: aliasPart ?? table, inner: hints.includes('inner'), fields: parseSelect(body) }
    }
    const [aliasPart, colPart] = token.includes(':') ? token.split(':') : [null, token]
    const name = colPart.replace(/"/g, '').split('::')[0]
    return { kind: 'col', name, alias: aliasPart ?? name }
  })
}

function project(db: DemoDb, table: string, row: Row, fields: Field[]): Row | null {
  const out: Row = {}
  for (const f of fields) {
    if (f.kind === 'star') Object.assign(out, row)
    else if (f.kind === 'col') out[f.alias] = row[f.name] ?? null
    else {
      const rel = RELATIONS[`${table}.${f.table}`]
      if (!rel) throw new Error(`demo client: no relation ${table} -> ${f.table}`)
      const target = db[f.table] ?? []
      if (rel.many) {
        const kids = target.filter(t => t[rel.foreign] === row[rel.local]).map(t => project(db, f.table, t, f.fields))
        if (f.inner && kids.length === 0) return null
        out[f.alias] = kids
      } else {
        const hit = target.find(t => t[rel.foreign] === row[rel.local])
        const value = hit ? project(db, f.table, hit, f.fields) : null
        if (f.inner && !value) return null
        out[f.alias] = value
      }
    }
  }
  return out
}

// ── Filters ────────────────────────────────────────────────────────────────

type Filter = (row: Row) => boolean

function compare(a: unknown, b: unknown): number {
  if (typeof a === 'number' && typeof b === 'number') return a - b
  if (typeof a === 'boolean' || typeof b === 'boolean') return Number(a) - Number(b)
  return String(a).localeCompare(String(b))
}

function likeToRegex(pattern: string, flags: string) {
  const escaped = pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/%/g, '.*').replace(/_/g, '.')
  return new RegExp(`^${escaped}$`, flags)
}

function op(col: string, operator: string, value: any): Filter {
  switch (operator) {
    case 'eq': return r => r[col] != null && compare(r[col], value) === 0
    case 'neq': return r => r[col] == null || compare(r[col], value) !== 0
    case 'gt': return r => r[col] != null && compare(r[col], value) > 0
    case 'gte': return r => r[col] != null && compare(r[col], value) >= 0
    case 'lt': return r => r[col] != null && compare(r[col], value) < 0
    case 'lte': return r => r[col] != null && compare(r[col], value) <= 0
    case 'like': return r => r[col] != null && likeToRegex(String(value), '').test(String(r[col]))
    case 'ilike': return r => r[col] != null && likeToRegex(String(value), 'i').test(String(r[col]))
    case 'is': return r => (value === null ? r[col] == null : r[col] === value)
    case 'in': {
      const list = Array.isArray(value) ? value : String(value).replace(/^\(|\)$/g, '').split(',')
      return r => list.some(v => r[col] != null && compare(r[col], v) === 0)
    }
    default: throw new Error(`demo client: unsupported filter ${operator}`)
  }
}

// ── Query builder ──────────────────────────────────────────────────────────

type Order = { col: string; ascending: boolean; nullsFirst: boolean }

class DemoQuery implements PromiseLike<Result> {
  private action: 'select' | 'insert' | 'update' | 'upsert' | 'delete' = 'select'
  private fields: Field[] = [{ kind: 'star' }]
  private returning = false
  private payload: Row[] = []
  private countMode = false
  private head = false
  private filters: Filter[] = []
  private orders: Order[] = []
  private from_: number | null = null
  private to_: number | null = null
  private limit_: number | null = null
  private one: 'single' | 'maybe' | null = null

  constructor(private db: DemoDb, private table: string) {}

  select(columns = '*', opts?: { count?: string; head?: boolean }) {
    this.fields = parseSelect(columns)
    if (this.action !== 'select') this.returning = true
    this.countMode = !!opts?.count
    this.head = !!opts?.head
    return this
  }
  insert(values: Row | Row[]) { return this.write('insert', values) }
  upsert(values: Row | Row[]) { return this.write('upsert', values) }
  update(values: Row) { return this.write('update', values) }
  delete() { this.action = 'delete'; return this }
  private write(action: 'insert' | 'upsert' | 'update', values: Row | Row[]) {
    this.action = action
    this.payload = (Array.isArray(values) ? values : [values]).map((v, i) => ({ id: `demo-new-${Date.now()}-${i}`, ...v }))
    return this
  }

  eq(c: string, v: any) { this.filters.push(op(c, 'eq', v)); return this }
  neq(c: string, v: any) { this.filters.push(op(c, 'neq', v)); return this }
  gt(c: string, v: any) { this.filters.push(op(c, 'gt', v)); return this }
  gte(c: string, v: any) { this.filters.push(op(c, 'gte', v)); return this }
  lt(c: string, v: any) { this.filters.push(op(c, 'lt', v)); return this }
  lte(c: string, v: any) { this.filters.push(op(c, 'lte', v)); return this }
  like(c: string, v: string) { this.filters.push(op(c, 'like', v)); return this }
  ilike(c: string, v: string) { this.filters.push(op(c, 'ilike', v)); return this }
  is(c: string, v: any) { this.filters.push(op(c, 'is', v)); return this }
  in(c: string, v: any[]) { this.filters.push(op(c, 'in', v)); return this }
  filter(c: string, operator: string, v: any) { this.filters.push(op(c, operator, v)); return this }
  not(c: string, operator: string, v: any) {
    const f = op(c, operator, v)
    this.filters.push(r => !f(r))
    return this
  }
  match(obj: Row) { for (const [k, v] of Object.entries(obj)) this.eq(k, v); return this }

  order(col: string, opts?: { ascending?: boolean; nullsFirst?: boolean }) {
    const ascending = opts?.ascending ?? true
    this.orders.push({ col: col.replace(/"/g, ''), ascending, nullsFirst: opts?.nullsFirst ?? !ascending })
    return this
  }
  range(from: number, to: number) { this.from_ = from; this.to_ = to; return this }
  limit(n: number) { this.limit_ = n; return this }
  single() { this.one = 'single'; return this }
  maybeSingle() { this.one = 'maybe'; return this }
  returns() { return this }
  abortSignal() { return this }
  throwOnError() { return this }

  private run(): Result {
    if (this.action !== 'select') {
      // Demo writes change nothing: hand back what was sent, or the rows hit.
      const rows = this.action === 'delete' || this.action === 'update'
        ? (this.db[this.table] ?? []).filter(r => this.filters.every(f => f(r))).map(r => ({ ...r, ...(this.payload[0] ?? {}) }))
        : this.payload
      if (!this.returning) return ok(null)
      return this.shape(rows.map(r => project(this.db, this.table, r, this.fields)).filter((r): r is Row => r !== null), rows.length)
    }

    let rows = (this.db[this.table] ?? []).filter(r => this.filters.every(f => f(r)))
    if (this.orders.length) {
      rows = [...rows].sort((a, b) => {
        for (const o of this.orders) {
          const av = a[o.col], bv = b[o.col]
          if (av == null && bv == null) continue
          if (av == null) return o.nullsFirst ? -1 : 1
          if (bv == null) return o.nullsFirst ? 1 : -1
          const c = compare(av, bv)
          if (c !== 0) return o.ascending ? c : -c
        }
        return 0
      })
    }
    const projected = rows.map(r => project(this.db, this.table, r, this.fields)).filter((r): r is Row => r !== null)
    const count = projected.length
    let page = projected
    if (this.from_ !== null && this.to_ !== null) page = page.slice(this.from_, this.to_ + 1)
    if (this.limit_ !== null) page = page.slice(0, this.limit_)
    if (this.head) return ok(null, this.countMode ? count : null)
    return this.shape(page, this.countMode ? count : null)
  }

  private shape(rows: Row[], count: number | null): Result {
    if (this.one === null) return ok(rows, count)
    if (rows.length === 1) return ok(rows[0], count)
    if (rows.length === 0 && this.one === 'maybe') return ok(null, count)
    return {
      data: null,
      error: { message: 'JSON object requested, multiple (or no) rows returned', code: 'PGRST116' },
      count,
      status: 406,
      statusText: 'Not Acceptable',
    }
  }

  then<A = Result, B = never>(resolve?: ((v: Result) => A | PromiseLike<A>) | null, reject?: ((e: unknown) => B | PromiseLike<B>) | null) {
    return Promise.resolve().then(() => this.run()).then(resolve, reject)
  }
}

// ── RPCs the dashboard calls ───────────────────────────────────────────────

function rpc(db: DemoDb, name: string, args: Record<string, any> = {}): Result {
  if (isReciprocalRpc(name)) return reciprocalRpc(db, name, args, { clubId: DEMO_CLUB.id, adminId: DEMO_ADMIN.id })
  switch (name) {
    case 'get_caddie_experience_mix': {
      const counts = new Map<string, number>()
      for (const c of db.caddies.filter(c => c.club_id === args.p_club_id && c.is_active)) {
        counts.set(c.experience_level, (counts.get(c.experience_level) ?? 0) + 1)
      }
      return ok([...counts].map(([level, count]) => ({ level, count })))
    }
    case 'get_attendance_history': {
      const byDate = new Map<string, number>()
      for (const a of db.caddie_attendance) {
        if (a.club_id === args.p_club_id && a.time_in && !a.is_absent) byDate.set(a.date, (byDate.get(a.date) ?? 0) + 1)
      }
      const days = [...byDate.keys()].sort().slice(-(args.p_days ?? 90))
      return ok(days.map(date => ({ date, attendance: byDate.get(date) })))
    }
    case 'club_member_emails': {
      const ids = new Set(db.player_club_memberships.filter(m => m.club_id === args.p_club_id).map(m => m.player_id))
      return ok(db.User.filter(u => ids.has(u.id)).map(u => ({ player_id: u.id, email: u.email ?? null })))
    }
    case 'get_available_tee_times': {
      const s = db.course_tee_time_settings.find(x => x.course_id === args.p_course_id)
      if (!s) return ok([])
      const mins = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5))
      const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}:00`
      const bookings = db.casual_tee_time_bookings.filter(b => b.course_id === args.p_course_id && b.booking_date === args.p_date && b.status !== 'CANCELLED')
      const blocks = db.course_blocks.filter(b => b.course_id === args.p_course_id && b.block_date === args.p_date)
      const slots = []
      for (let m = mins(s.first_tee_time); m <= mins(s.last_tee_time); m += s.tee_interval_minutes) {
        const time = hhmm(m)
        const booked = bookings
          .filter(b => b.tee_time === time)
          .reduce((n, b) => n + db.casual_tee_time_players.filter(p => p.booking_id === b.id).length, 0)
        const block = blocks.find(b => m >= mins(b.start_time) && m < mins(b.end_time))
        slots.push({
          time_slot: time,
          remaining_capacity: block ? 0 : Math.max(0, s.max_players_per_slot - booked),
          is_blocked: !!block,
          block_reason: block?.reason ?? null,
        })
      }
      return ok(slots)
    }
    default:
      return ok(null)
  }
}

// ── The client ─────────────────────────────────────────────────────────────

const demoUser = {
  id: DEMO_ADMIN.id,
  email: DEMO_ADMIN.email,
  aud: 'authenticated',
  role: 'authenticated',
  app_metadata: {},
  user_metadata: { name: DEMO_ADMIN.name },
  created_at: '2025-01-06T08:00:00.000Z',
}
const demoSession = {
  access_token: 'demo',
  refresh_token: 'demo',
  token_type: 'bearer',
  expires_in: 3600,
  expires_at: Math.floor(Date.now() / 1000) + 3600,
  user: demoUser,
}

const channel = () => {
  const ch = { on: () => ch, subscribe: () => ch, unsubscribe: async () => 'ok' }
  return ch
}

export function createDemoClient(db: DemoDb = getDemoDb()) {
  return {
    from: (table: string) => new DemoQuery(db, table),
    rpc: (name: string, args?: Record<string, any>) => Promise.resolve(rpc(db, name, args)),
    channel,
    removeChannel: async () => 'ok',
    removeAllChannels: async () => [],
    auth: {
      getSession: async () => ({ data: { session: demoSession }, error: null }),
      getUser: async () => ({ data: { user: demoUser }, error: null }),
      getClaims: async () => ({ data: { claims: { sub: demoUser.id, email: demoUser.email } }, error: null }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
      signOut: async () => ({ error: null }),
      updateUser: async () => ({ data: { user: demoUser }, error: null }),
      setSession: async () => ({ data: { session: demoSession, user: demoUser }, error: null }),
      signInWithPassword: async () => ({ data: { session: demoSession, user: demoUser }, error: null }),
      exchangeCodeForSession: async () => ({ data: { session: demoSession, user: demoUser }, error: null }),
      verifyOtp: async () => ({ data: { session: demoSession, user: demoUser }, error: null }),
    },
    storage: {
      from: () => ({
        upload: async (path: string) => ({ data: { path }, error: null }),
        remove: async () => ({ data: [], error: null }),
        getPublicUrl: () => ({ data: { publicUrl: '' } }),
        createSignedUrl: async () => ({ data: { signedUrl: '' }, error: null }),
      }),
    },
  }
}
