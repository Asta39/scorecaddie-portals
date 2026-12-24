import type { Metadata } from 'next'
import { FeaturePage } from '@/components/feature-page'
import { ClubSources } from '@/components/club-sources'
import { clubSections } from '@/content/clubs'

export const metadata: Metadata = {
  title: 'For club members',
  description:
    'What you get when your club is on ScoreCaddie: joining, news, competitions, tee times, the clubhouse and caddies, kept up to date by your club’s office. Coming soon to iPhone and Android.',
}

export default function Clubs() {
  return (
    <FeaturePage
      role="clubs"
      title="For club members."
      lead="Your club’s news, competitions, tee times, clubhouse and caddies in the app, kept up to date by the club office."
      sections={clubSections}
      outro={<ClubSources />}
      crossLink={{ lead: 'There’s more to the app than your club.', text: 'See ScoreCaddie for golfers', href: '/golfers' }}
    />
  )
}
