import type { NextConfig } from 'next'

/** Without these a production site loses every sign-up and the privacy page has no contact address. */
const REQUIRED_IN_PRODUCTION = ['NEXT_PUBLIC_SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY', 'NEXT_PUBLIC_CONTACT_EMAIL'] as const

type Env = Record<string, string | undefined>

/** Names of required variables that are unset or blank. Only Vercel production deploys need them. */
export function missingProductionEnv(env: Env): string[] {
  if (env.VERCEL_ENV !== 'production') return []
  return REQUIRED_IN_PRODUCTION.filter((name) => !env[name]?.trim())
}

/** Stops a production build that would go live without them. Names the variables, never their values. */
export function assertProductionEnv(env: Env): void {
  const missing = missingProductionEnv(env)
  if (missing.length) {
    throw new Error(
      `[website] Production build stopped. Missing environment variables: ${missing.join(', ')}. ` +
        'Set them for the Production environment in the Vercel project settings.',
    )
  }
}

assertProductionEnv(process.env)

const nextConfig: NextConfig = {
  images: { formats: ['image/avif', 'image/webp'] },
}

export default nextConfig
