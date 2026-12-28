'use server'

import { createAdminClient } from '@scorecaddie/shared/supabase-admin'
import { handleSignup, type SignupState } from '@/lib/signup'

/** Adds an address to the launch-day list. Runs only on the server. */
export async function joinLaunchList(_prev: SignupState, fd: FormData): Promise<SignupState> {
  return handleSignup(fd, async (row) => {
    // createAdminClient throws when env vars are missing; handleSignup turns that into the friendly error.
    const { error } = await createAdminClient().from('launch_signups').insert(row)
    return error ? { error: { code: error.code } } : { error: null }
  })
}
