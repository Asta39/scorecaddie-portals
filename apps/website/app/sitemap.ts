import type { MetadataRoute } from 'next'
import { siteUrl } from '@/lib/site'

export const dynamic = 'force-static'

/** Trailing slashes, as the static export serves every page (trailingSlash: true). */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl()
  return ['/', '/golfers/', '/coaches/', '/clubs/', '/privacy/'].map((p) => ({ url: `${base}${p}`, lastModified: new Date('2026-12-17') }))
}
