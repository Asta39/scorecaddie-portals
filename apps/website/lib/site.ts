import { normalizeBasePath } from './base-path'

/** The public address, without a trailing slash: SITE_URL, or https://scorecaddie.app when unset. */
export function siteUrl(): string {
  return (process.env.SITE_URL || 'https://scorecaddie.app').trim().replace(/\/+$/, '')
}

/**
 * The root layout's metadataBase: SITE_URL without the base path. Next already puts the base path in
 * front of file-based images (opengraph-image.jpg, icons), so keeping it here would double it
 * (…/scorecaddie-portals/scorecaddie-portals/opengraph-image.jpg). A hand-written relative URL in
 * metadata would need withBase() for the same reason.
 */
export function metadataBase(): URL {
  const url = siteUrl()
  const base = normalizeBasePath(process.env.NEXT_PUBLIC_BASE_PATH)
  return new URL(base && url.endsWith(base) ? `${url.slice(0, -base.length)}/` : url)
}

/** True on builds that must stay out of search engines (the GitHub Pages preview sets NEXT_PUBLIC_NOINDEX=1). */
export function noindex(): boolean {
  return process.env.NEXT_PUBLIC_NOINDEX === '1'
}

/** The root layout's robots metadata: noindex, nofollow on those builds, the default otherwise. */
export function robotsMeta(): { index: false; follow: false } | undefined {
  return noindex() ? { index: false, follow: false } : undefined
}
