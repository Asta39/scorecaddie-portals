/**
 * Demo mode runs the dashboard on made-up Karen Country Club data
 * (lib/demo/fixtures.ts) with no sign-in and no Supabase at all. It exists so
 * marketing screenshots can be taken on a developer's machine.
 *
 * It is on only when BOTH hold:
 *   - NODE_ENV is 'development' (`next dev`). `next build` and `next start`
 *     always run as 'production', so a deployed dashboard can't enable it.
 *   - NEXT_PUBLIC_CLUB_ADMIN_DEMO is exactly '1'.
 *
 * Callers also write `process.env.NODE_ENV !== 'production' &&` inline in
 * front of getDemoMode(). Next replaces NODE_ENV with a literal at build
 * time, so production bundles drop the demo branch and its fixtures.
 */
export function demoModeEnabled(env: { NODE_ENV?: string; NEXT_PUBLIC_CLUB_ADMIN_DEMO?: string }): boolean {
  return env.NODE_ENV === 'development' && env.NEXT_PUBLIC_CLUB_ADMIN_DEMO === '1'
}

export function getDemoMode(): boolean {
  // Each variable is written out in full: Next only inlines process.env.X
  // that way, which is how the browser bundle sees the flag.
  return demoModeEnabled({
    NODE_ENV: process.env.NODE_ENV,
    NEXT_PUBLIC_CLUB_ADMIN_DEMO: process.env.NEXT_PUBLIC_CLUB_ADMIN_DEMO,
  })
}
