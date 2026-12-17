import type { Metadata, Viewport } from 'next'
import './globals.css'
import { SiteFooter } from '@/components/site-footer'
import { metadataBase, robotsMeta } from '@/lib/site'

export const metadata: Metadata = {
  // The site's origin; Next adds the base path to the share image and icons itself (see lib/site.ts).
  metadataBase: metadataBase(),
  // noindex, nofollow on the GitHub Pages preview (NEXT_PUBLIC_NOINDEX=1).
  robots: robotsMeta(),
  title: { default: 'ScoreCaddie: your golf, all in one app', template: '%s · ScoreCaddie' },
  description:
    'Keep score, track your handicap, book tee times, practise and find a coach. Built for golf in Kenya. Coming soon to iPhone and Android.',
  openGraph: { siteName: 'ScoreCaddie', type: 'website', locale: 'en_KE' },
}

export const viewport: Viewport = { themeColor: '#FFFFFF' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-KE" data-scroll-behavior="smooth">
      <body>
        {children}
        <SiteFooter />
      </body>
    </html>
  )
}
