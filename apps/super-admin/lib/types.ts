/**
 * Row shapes for the Supabase queries this portal runs. The Supabase clients
 * are untyped, so these cover only the columns the code actually reads.
 */

/** `clubs(name)` embedded on a joined row. */
export type ClubName = { name: string } | null

/** `club_admins` with `clubs(name, location)`. */
export type ClubAdminRow = {
  id: string
  club_id: string | null
  name: string | null
  email: string | null
  is_active: boolean
  created_at: string
  clubs?: { name: string; location: string | null } | null
}

/** `clubs` (`select('*')`). */
export type ClubRow = {
  id: string
  name: string
  location: string | null
  region: string | null
  status: string
  course_id: string | null
  logo_url: string | null
  onboarded_at: string
}

/** `caddies` (`select('*')`), as read on the club detail page. */
export type ClubCaddieRow = {
  id: string
  name: string
  phone: string
  experience_level: string
  is_active: boolean
  paid_until: string | null
}

/** `caddie_payments` with `clubs(name)`. */
export type PaymentRow = {
  id: string
  created_at: string
  amount_kes: number
  status: string
  paystack_reference: string | null
  caddie_count: number | null
  clubs?: ClubName
}

/** `platform_flags` with `clubs(name)` and optionally `caddies(name)`. */
export type FlagRow = {
  id: string
  created_at: string
  resolved: boolean
  resolved_note: string | null
  severity: string | null
  type: string
  message: string | null
  flag_type?: string | null
  details?: string | null
  clubs?: ClubName
  caddies?: { name: string } | null
}

/** A `Course` option for the club pickers. */
export type CourseOption = { id: string; name: string }

/** What the dashboard page passes to the dashboard cards. */
export type DashboardData = {
  totalClubs: number
  totalCaddies: number
  /** Never set by the dashboard query; the users-by-role chart reads it as 0. */
  totalGolfers?: number
  unresolvedFlags: number
  mrr: number
  allPayments: { created_at: string; amount_kes: number }[]
  monthlyRevenue: { month: string; amount: number }[]
  clubCaddies: { name: string; caddies: number; active: number }[]
  recentPayments: PaymentRow[]
  flags: FlagRow[]
}
