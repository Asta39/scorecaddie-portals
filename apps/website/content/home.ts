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
const pictures: Record<string, Picture> = {
  'player/handicap': {
    image: '/shots/player/cards/handicap.png',
    alt: 'The last 20 score differentials, with the best 8 in green: your index comes from the green ones, and beating 14.0 drops one out.',
    width: 1110,
    height: 834,
  },
  'player/scoring': {
    image: '/shots/player/cards/scoring.png',
    alt: 'Scoring hole 1 at Karen Country Club: par 4, 340 yards, a 4 entered for a par, with fairway hit and green in regulation.',
    width: 1160,
    height: 1270,
  },
  'player/tee-time': {
    image: '/shots/player/cards/tee-time.png',
    alt: 'Choosing a tee time: Saturday 19 December picked, with slots from 06:30 and the 07:40 slot selected, 4 spots each.',
    width: 1108,
    height: 978,
  },
  'player/stats': {
    image: '/shots/player/cards/stats.png',
    alt: 'Average score card: 86.8, down from 89.2, with a line falling from August to December.',
    width: 540,
    height: 549,
  },
  'player/range': {
    image: '/shots/player/cards/range.png',
    alt: 'My carries from 6 range sessions: driver 237 yards, 7 iron 162, sand wedge 93, and six more clubs.',
    width: 1110,
    height: 772,
  },
  'player/club': {
    image: '/shots/player/cards/club.png',
    alt: 'Next club event: Monthly Medal on Sunday 20 December, stroke play from 07:30, 20 entered, with Enter and Details buttons.',
    width: 1110,
    height: 709,
  },
  'coach/next-up': {
    image: '/shots/coach/cards/next-up.png',
    alt: 'Next up today at 17:30: Short game clinic at Karen Country Club, 6 of 6 booked and 1 still owes, with Open session and Share buttons.',
    width: 1110,
    height: 795,
  },
  'coach/students': {
    image: '/shots/coach/cards/students.png',
    alt: 'Your students, sorted by who owes: Mercy Chebet and Tom Ochieng owe KES 2,000, Lucy Nyambura owes KES 1,800.',
    width: 1108,
    height: 715,
  },
  'coach/drills': {
    image: '/shots/coach/cards/drills.png',
    alt: 'Most sent drill: Gate putting, putting for beginners in 15 minutes, sent to 2 players, with Send to a student and Edit buttons.',
    width: 1110,
    height: 642,
  },
  'coach/money': {
    image: '/shots/coach/cards/money.png',
    alt: 'Collected KES 36,100, 79% of what was billed, with KES 9,600 to come and 6 players who owe.',
    width: 1110,
    height: 642,
  },
  'coach/page': {
    image: '/shots/coach/cards/page.png',
    alt: 'A coach’s public page: Amani Odhiambo, PGA Professional, with a Call button and the Karen Country Club crest, and the Junior academy on Saturday 19 December to book for KES 2,000.',
    width: 1108,
    height: 1048,
  },
  'coach/share': {
    image: '/shots/coach/cards/share.png',
    alt: 'A story-sized share card for the Gate putting drill: the three steps, a line inviting players to book a lesson with Amani, and his name and club.',
    width: 620,
    height: 1072,
  },
}

const withPictures = (copy: TileCopy[], prefix: string): Tile[] =>
  copy.flatMap((c) => {
    const p = pictures[`${prefix}/${c.key}`]
    return p ? [{ title: c.title, line: c.line, tone: c.tone, ...p }] : []
  })

export const golferTiles = withPictures(golferCopy, 'player')
export const coachTiles = withPictures(coachCopy, 'coach')

/** A cut-out iPhone with the Today screen modelled in (public/shots), the home hero's subject. */
/** widthClass and sizes travel with the picture: the hand-held one is wider for the same phone size. */
export type HeroPhone = { src: string; width: number; height: number; alt: string; widthClass: string; sizes: string }

const todayAlt =
  'ScoreCaddie’s Today screen: Handicap Index 12.3, down 0.3 since the last round, low 12.3, with a chart of the last 18 rounds falling to it and buttons to start a round or book a tee time.'

/** A: the phone on its own, front on. */
export const heroPhone: HeroPhone = {
  src: '/shots/hero-iphone.webp',
  width: 926,
  height: 1894,
  alt: `An iPhone showing ${todayAlt}`,
  widthClass: 'w-[230px] sm:w-[300px] lg:w-[380px]',
  sizes: '(min-width: 1024px) 380px, (min-width: 640px) 300px, 230px',
}

/** B: the same screen in a hand holding the phone by its edges; the wrist fades out through the bottom edge. */
export const heroPhoneInHand: HeroPhone = {
  src: '/shots/hero-iphone-hand.webp',
  width: 1200,
  height: 1485,
  alt: `A hand holding an iPhone by its edges, showing ${todayAlt}`,
  widthClass: 'w-[330px] sm:w-[460px] lg:w-[580px]',
  sizes: '(min-width: 1024px) 580px, (min-width: 640px) 460px, 330px',
}

/** The two hero pictures by name, so the home page picks one in a single line. */
export const heroPhones = { alone: heroPhone, inHand: heroPhoneInHand }
