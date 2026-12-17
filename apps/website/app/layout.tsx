import type { Metadata, Viewport } from 'next'
import './globals.css'
import { SiteFooter } from '@/components/site-footer'

const siteUrl = process.env.SITE_URL || 'https://scorecaddie.app'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: 'ScoreCaddie: your golf, all in one app', template: '%s · ScoreCaddie' },
  description:
    'Keep score, track your handicap, book tee times, practise and find a coach. Built for golf in Kenya. Coming soon to iPhone and Android.',
  openGraph: { siteName: 'ScoreCaddie', type: 'website', locale: 'en_KE' },
}

export const viewport: Viewport = { themeColor: '#F2F2F7' }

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
