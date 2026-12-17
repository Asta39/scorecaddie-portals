import type { MetadataRoute } from 'next'
import { noindex, siteUrl } from '@/lib/site'

export const dynamic = 'force-static'

export default function robots(): MetadataRoute.Robots {
  // The GitHub Pages preview stays out of search engines (the page metadata says noindex too).
  if (noindex()) return { rules: { userAgent: '*', disallow: '/' } }
  return { rules: { userAgent: '*', allow: '/' }, sitemap: `${siteUrl()}/sitemap.xml` }
}
