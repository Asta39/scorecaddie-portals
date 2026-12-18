/**
 * Supabase server client for club-admin.
 * Wraps the one in @scorecaddie/shared to avoid duplication.
 */
import { createServerSupabaseClient } from '@scorecaddie/shared/supabase-server'
import { getDemoMode } from '@/lib/demo/mode'
import { createDemoClient } from '@/lib/demo/client'

export async function createClient(): ReturnType<typeof createServerSupabaseClient> {
  // Local demo mode only (lib/demo/mode.ts). The NODE_ENV check is inline so
  // production bundles drop this branch and the demo data with it.
  if (process.env.NODE_ENV !== 'production' && getDemoMode()) {
    return createDemoClient() as unknown as Awaited<ReturnType<typeof createServerSupabaseClient>>
  }
  return createServerSupabaseClient()
}
