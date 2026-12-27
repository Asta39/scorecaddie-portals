/**
 * Turns the rows of `app_errors` (what went wrong on players' phones) into
 * the list the Errors page shows: one entry per problem, not one per report.
 */

export type AppErrorRow = {
  id: string
  user_id: string
  app_version: string | null
  platform: string | null
  place: string
  message: string
  stack: string | null
  occurrences: number
  /** When it happened, by the phone's clock. */
  occurred_at: string
  /** When the server received it. */
  created_at: string
}

export type AffectedPlayer = { userId: string; times: number; lastSeen: string }

export type ErrorGroup = {
  key: string
  place: string
  /** The message of the most recent report. */
  message: string
  stack: string | null
  times: number
  firstSeen: string
  lastSeen: string
  players: AffectedPlayer[]
  /** Newest first. */
  versions: string[]
  platforms: string[]
  /** Every report in the group, so clearing removes exactly what was shown. */
  ids: string[]
}

export const PERIODS = [
  { key: '1', label: '24 hours', days: 1 },
  { key: '7', label: '7 days', days: 7 },
  { key: '30', label: '30 days', days: 30 },
  { key: 'all', label: 'All', days: null },
] as const

export type Period = (typeof PERIODS)[number]

/** The period in the address bar, or 7 days when it is missing or unknown. */
export function periodFrom(value: string | string[] | undefined): Period {
  return PERIODS.find((p) => p.key === value) ?? PERIODS[1]
}

/** Start of the period, or null for all time. */
export function periodStart(period: Period, now: Date): string | null {
  if (period.days === null) return null
  return new Date(now.getTime() - period.days * 24 * 60 * 60 * 1000).toISOString()
}

/**
 * The message without the parts that differ from one report to the next, so
 * "Round 12 has no course" and "Round 57 has no course" are one problem.
 */
export function messageShape(message: string): string {
  return message
    .replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi, '#')
    .replace(/\d+/g, '#')
    .replace(/\s+/g, ' ')
    .trim()
}

/** When it happened. A phone whose clock runs ahead can't report the future. */
export function seenAt(row: Pick<AppErrorRow, 'occurred_at' | 'created_at'>): string {
  const occurred = new Date(row.occurred_at).getTime()
  const received = new Date(row.created_at).getTime()
  return new Date(Math.min(occurred, received)).toISOString()
}

/** One entry per problem, the most recently seen first. */
export function groupErrors(rows: AppErrorRow[]): ErrorGroup[] {
  const byKey = new Map<string, { row: AppErrorRow; at: string }[]>()
  for (const row of rows) {
    const key = `${row.place}\n${messageShape(row.message)}`
    const reports = byKey.get(key) ?? []
    reports.push({ row, at: seenAt(row) })
    byKey.set(key, reports)
  }

  const groups = [...byKey].map(([key, reports]): ErrorGroup => {
    reports.sort((a, b) => b.at.localeCompare(a.at))
    const latest = reports[0].row
    const players = new Map<string, AffectedPlayer>()
    for (const { row, at } of reports) {
      const player = players.get(row.user_id)
      if (player) player.times += row.occurrences
      else players.set(row.user_id, { userId: row.user_id, times: row.occurrences, lastSeen: at })
    }
    const distinct = (values: (string | null)[]) => [...new Set(values.filter((v): v is string => !!v))]
    return {
      key,
      place: latest.place,
      message: latest.message,
      stack: reports.find((r) => r.row.stack)?.row.stack ?? null,
      times: reports.reduce((sum, r) => sum + r.row.occurrences, 0),
      firstSeen: reports[reports.length - 1].at,
      lastSeen: reports[0].at,
      players: [...players.values()],
      versions: distinct(reports.map((r) => r.row.app_version)).sort((a, b) => b.localeCompare(a, 'en', { numeric: true })),
      platforms: distinct(reports.map((r) => r.row.platform)).sort(),
      ids: reports.map((r) => r.row.id),
    }
  })

  return groups.sort((a, b) => b.lastSeen.localeCompare(a.lastSeen))
}

export function countPlayers(groups: ErrorGroup[]): number {
  return new Set(groups.flatMap((g) => g.players.map((p) => p.userId))).size
}

/** "1 player", "3 players". */
export function plural(count: number, noun: string): string {
  return `${count.toLocaleString('en-KE')} ${noun}${count === 1 ? '' : 's'}`
}

const PLATFORM_NAMES: Record<string, string> = { ios: 'iPhone', android: 'Android' }

export function platformName(platform: string): string {
  return PLATFORM_NAMES[platform] ?? platform
}

/** Splits a list so ids fit in a request address. */
export function chunk<T>(items: T[], size: number): T[][] {
  const chunks: T[][] = []
  for (let i = 0; i < items.length; i += size) chunks.push(items.slice(i, i + size))
  return chunks
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** The most reports the page loads, and so the most one request clears. */
export const MAX_REPORTS = 1000

/** The ids in a clear request, or null if it isn't a valid one. */
export function parseClearIds(body: unknown): string[] | null {
  const ids = (body as { ids?: unknown } | null)?.ids
  if (!Array.isArray(ids) || ids.length === 0 || ids.length > MAX_REPORTS) return null
  return ids.every((id): id is string => typeof id === 'string' && UUID.test(id)) ? ids : null
}
