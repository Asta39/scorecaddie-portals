import type { Metadata } from 'next'
import { FeaturePage } from '@/components/feature-page'
import { coachSections } from '@/content/coaches'

export const metadata: Metadata = {
  title: 'For coaches',
  description:
    'Run your coaching from your phone: sessions and roll calls, students, drills, and money from M-Pesa, cash and bank. Coming soon to iPhone and Android.',
}

export default function Coaches() {
  return (
    <FeaturePage
      role="coaches"
      photo="/photos/coaches-hero.webp"
      objectPosition="object-[50%_0%]"
      fade="deep"
      title="For coaches."
      lead="Your sessions, students, drills and money, run from your phone."
      sections={coachSections}
      crossLink={{ lead: 'Play as well?', text: 'See ScoreCaddie for golfers', href: '/golfers' }}
    />
  )
}
