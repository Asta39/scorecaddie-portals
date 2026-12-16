import type { Tile } from '@/components/feature-tile'
import type { Tone } from '@/lib/tokens'

type TileCopy = { key: string; title: string; line: string; tone?: Tone }
type Picture = Pick<Tile, 'image' | 'alt' | 'width' | 'height'>

const golferCopy: TileCopy[] = [
  { key: 'handicap', title: 'Your handicap, kept for you', line: 'World Handicap System, updated after every round.', tone: 'green' },
  { key: 'scoring', title: 'Score as you play', line: 'Hole by hole, on your own or with your group.' },
  { key: 'tee-time', title: 'Book a tee time', line: 'Pick your club, a day and a time. Done.' },
  { key: 'stats', title: 'See where the shots go', line: 'Your rounds, trends and best scores.' },
  { key: 'range', title: 'Practise with a plan', line: 'Range sessions, drills from your coach, progress.', tone: 'teal' },
  { key: 'club', title: 'Your club in your pocket', line: 'News, events, members and the clubhouse menu.' },
]

const coachCopy: TileCopy[] = [
  { key: 'next-up', title: 'Your next session, first', line: 'Who’s booked, where and when.', tone: 'teal' },
  { key: 'students', title: 'Every student in one place', line: 'Lessons, progress and who still owes.' },
  { key: 'drills', title: 'Drills you send', line: 'Build a drill once, send it to any student.' },
  { key: 'money', title: 'Money, tracked', line: 'M-Pesa, cash and bank, by session.', tone: 'orange' },
  { key: 'page', title: 'A page golfers can book', line: 'Your lessons, sessions and prices.' },
  { key: 'share', title: 'Share to your socials', line: 'Story cards for your drills and sessions.', tone: 'violet' },
]

/** Cut-out cards from the app, filled in from the captures (public/shots/...). */
const pictures: Record<string, Picture> = {}

const withPictures = (copy: TileCopy[], prefix: string): Tile[] =>
  copy.flatMap((c) => {
    const p = pictures[`${prefix}/${c.key}`]
    return p ? [{ title: c.title, line: c.line, tone: c.tone, ...p }] : []
  })

export const golferTiles = withPictures(golferCopy, 'player')
export const coachTiles = withPictures(coachCopy, 'coach')
