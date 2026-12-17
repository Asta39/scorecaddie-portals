/**
 * The sub-path the site is served under: '' locally, '/scorecaddie-portals' on GitHub Pages.
 * Set at build time with NEXT_PUBLIC_BASE_PATH (next.config.ts uses the same rule for basePath).
 */
export function normalizeBasePath(raw: string | undefined): string {
  const trimmed = (raw ?? '').trim().replace(/^\/+|\/+$/g, '')
  return trimmed ? `/${trimmed}` : ''
}

/**
 * Puts the base path in front of a root-relative path ('/photos/x.jpg'), once. next/link and next/image
 * (through lib/image-loader.ts) already do this; use it for anything else: CSS url() backgrounds, plain
 * <img>, <source> or <a href>. Full URLs, '//' URLs, anchors and relative paths are left alone.
 * Reads the env on each call; Next inlines NEXT_PUBLIC_ values into the browser bundle.
 */
export function withBase(path: string, base: string = normalizeBasePath(process.env.NEXT_PUBLIC_BASE_PATH)): string {
  if (!base || !path.startsWith('/') || path.startsWith('//')) return path
  if (path === base || path.startsWith(`${base}/`)) return path
  return `${base}${path}`
}
