import { createBrowserClient } from '@supabase/ssr'
import { getDemoMode } from '@/lib/demo/mode'
import { createDemoClient } from '@/lib/demo/client'

function createSupabaseClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co',
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder'
  )
}

export function createClient(): ReturnType<typeof createSupabaseClient> {
  // Local demo mode only (lib/demo/mode.ts). The NODE_ENV check is inline so
  // production bundles drop this branch and the demo data with it.
  if (process.env.NODE_ENV !== 'production' && getDemoMode()) {
    return createDemoClient() as unknown as ReturnType<typeof createSupabaseClient>
  }
  return createSupabaseClient()
}
