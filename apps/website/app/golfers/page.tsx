import type { Metadata } from 'next'
import { FeaturePage } from '@/components/feature-page'
import { golferSections } from '@/content/golfers'

export const metadata: Metadata = {
  title: 'For golfers',
  description:
    'Keep score, track your handicap, book tee times, practise, follow your club and find a coach. Everything ScoreCaddie does for golfers in Kenya. Coming soon to iPhone and Android.',
}

export default function Golfers() {
  return (
    <FeaturePage
      role="golfers"
      photo="/photos/golfers-hero.jpg"
      objectPosition="object-[50%_50%]"
      title="For golfers."
      lead="Your score, handicap, tee times, practice, club and coach, all in one app."
      sections={golferSections}
      crossLink={{ lead: 'Coaching your students?', text: 'See ScoreCaddie for coaches', href: '/coaches' }}
    />
  )
}
