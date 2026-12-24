import type { MetadataRoute } from 'next'

const base = process.env.SITE_URL || 'https://scorecaddie.app'

export default function sitemap(): MetadataRoute.Sitemap {
  return ['', '/golfers', '/coaches', '/clubs', '/privacy'].map((p) => ({ url: `${base}${p}`, lastModified: new Date('2026-12-17') }))
}
