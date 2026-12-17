import type { NextConfig } from 'next'
import { normalizeBasePath } from './lib/base-path'

/** Without these the GitHub Pages site would show every visitor "Something went wrong" on sign-up. */
const REQUIRED_ON_GITHUB_ACTIONS = ['NEXT_PUBLIC_SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_ANON_KEY'] as const

type Env = Record<string, string | undefined>

/** Names of required variables that are unset or blank. Only builds on GitHub Actions (the Pages deploy) need them. */
export function missingProductionEnv(env: Env): string[] {
  if (env.GITHUB_ACTIONS !== 'true') return []
  return REQUIRED_ON_GITHUB_ACTIONS.filter((name) => !env[name]?.trim())
}

/** Stops a deploy build that would go live without them. Names the variables, never their values. */
export function assertProductionEnv(env: Env): void {
  const missing = missingProductionEnv(env)
  if (missing.length) {
    throw new Error(
      `[website] Build stopped. Missing environment variables: ${missing.join(', ')}. ` +
        'Set them as repository variables (Settings → Secrets and variables → Actions → Variables).',
    )
  }
}

/** '' locally (the site at /), '/scorecaddie-portals' for GitHub Pages. */
export function basePathFrom(env: Env): string {
  return normalizeBasePath(env.NEXT_PUBLIC_BASE_PATH)
}

assertProductionEnv(process.env)

const nextConfig: NextConfig = {
  // A static site in out/, for GitHub Pages: no server, so no Server Actions or image optimisation.
  output: 'export',
  // /golfers/ → out/golfers/index.html, which GitHub Pages serves without a rewrite.
  trailingSlash: true,
  basePath: basePathFrom(process.env),
  // Files from public/ as they are, under the base path (see lib/image-loader.ts).
  images: { loader: 'custom', loaderFile: './lib/image-loader.ts' },
}

export default nextConfig
