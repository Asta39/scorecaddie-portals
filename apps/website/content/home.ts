import type { Tone } from '@/lib/tokens'

/**
 * A picture from the app on the home page: a card cut out of a capture, or a whole screen
 * (its rounded corners are in the file). width and height are the file's pixels; captures
 * are 3x an iPhone 17 (tests/home-pictures.test.ts checks them).
 * The home page has its own pictures, never the /golfers or /coaches files (tests/content.test.ts).
 */
export type HomePicture = { src: string; alt: string; width: number; height: number; kind: 'card' | 'screen' }

/** A second, smaller picture laid over the main one's lower edge, with its own width, overlap and `sizes`. */
export type FloatPicture = HomePicture & { className: string; sizes: string }

export type HomeTile = { title: string; line: string; tone?: Tone; picture: HomePicture; tall?: boolean }

type Base = {
  id: string
  /** A small label above the headline: the activity, never the role. */
  eyebrow: string
  title: string
  body: string
  /** A quiet link under the copy, to the page that goes deeper. */
  more?: { href: string; text: string }
}

/**
 * One thing you can do in ScoreCaddie, laid out so neighbours differ:
 * - split: text beside a stage holding the picture (and maybe a second one floating over it), stacked below 1024px;
 * - centre: centred text over one wide stage with the pictures side by side;
 * - bento: a headline over 2 to 4 tiles, each with its own title, line and card;
 * - panel: one big washed panel, centred text and a staggered grid of cards.
 */
export type HomeSection =
  | (Base & { layout: 'split'; side: 'left' | 'right'; tone?: Tone; main: HomePicture; float?: FloatPicture })
  | (Base & { layout: 'centre'; tone?: Tone; pictures: HomePicture[] })
  | (Base & { layout: 'bento'; tiles: HomeTile[] })
  | (Base & { layout: 'panel'; tone: Tone; pictures: HomePicture[] })

const card = (src: string, width: number, height: number, alt: string): HomePicture => ({ src, width, height, alt, kind: 'card' })

/* Cards cut for the home page (tool/site_shots/crop_cards.py in the app repo); the role pages never show these files. */
const pictures = {
  handicap: card(
    '/shots/player/cards/handicap.png',
    1110,
    834,
    'The last 20 score differentials, with the best 8 in green: your index comes from the green ones, and beating 14.0 drops one out.',
  ),
  scoring: card(
    '/shots/player/cards/scoring.png',
    1160,
    1270,
    'Scoring hole 1 at Karen Country Club: par 4, 340 yards, a 4 entered for a par, with fairway hit and green in regulation.',
  ),
  waysToPlay: card(
    '/shots/home/ways-to-play.png',
    1110,
    327,
    'Three ways to start a round: Scan a card, from a photo; Group round, to score live; and Join a round, by scanning or typing a code.',
  ),
  teeTime: card(
    '/shots/player/cards/tee-time.png',
    1108,
    978,
    'Choosing a tee time: Saturday 19 December picked, with slots from 06:30 and the 07:40 slot selected, 4 spots each.',
  ),
  clubhouse: card(
    '/shots/home/clubhouse-lunch.png',
    1110,
    708,
    'Lunch today at the clubhouse: 6 of 8 tables free at 13:00, a choice of the terrace or the dining room at 13:00 or 13:30, and a Choose your table button.',
  ),
  range: card(
    '/shots/player/cards/range.png',
    1110,
    772,
    'My carries from 6 range sessions: driver 237 yards, 7 iron 162, sand wedge 93, and six more clubs.',
  ),
  stats: card(
    '/shots/player/cards/stats.png',
    540,
    549,
    'Average score card: 86.8, down from 89.2, with a line falling from August to December.',
  ),
  shareRound: card(
    '/shots/home/share-round.webp',
    622,
    1104,
    'A card to share a round: 82, 11 over, at Muthaiga Golf Club on Monday 14 December from the blue tees, with 2 under par, 4 pars, 11 bogeys, 36 putts and the scores hole by hole.',
  ),
  clubEvents: {
    src: '/shots/home/club-events.webp',
    width: 1206,
    height: 2622,
    kind: 'screen',
    alt: 'The Events tab for Karen Country Club: coming up, the Monthly Medal on Sunday 20 December, stroke play from 07:30 with 20 entered and an Enter button, and the Captain’s Prize on 10 January, then the November Medal results.',
  },
  memberCard: card(
    '/shots/home/member-card.webp',
    1110,
    1485,
    'A Karen Country Club member card for full member Njeri Wambugu, Handicap Index 12.3: member number KCC 2417, member since March 2024, valid until 31 March 2027, with a QR code.',
  ),
  reciprocalPartners: card(
    '/shots/home/reciprocal-partners.png',
    1110,
    594,
    'Partner clubs while booking a tee time, each with its crest: Muthaiga Golf Club in Nairobi, reciprocal KSh 2,500 with 2 visits left this month, and Sigona Golf Club in Kikuyu, reciprocal KSh 1,500 with 2 visits left this month.',
  ),
  reciprocalPass: card(
    '/shots/home/reciprocal-pass.png',
    1110,
    1827,
    'A reciprocal pass for Sigona Golf Club, marked Ready: Njeri Wambugu on Tuesday 22 December at 07:10 for 18 holes, KSh 1,500 at the pro shop, Handicap Index 12.3 as of 18 December, home club Karen Country Club as a full member, with a QR code and the code S3X 5SZ to read out.',
  ),
  coachPage: card(
    '/shots/coach/cards/page.png',
    1108,
    1048,
    'A coach’s public page: Amani Odhiambo, PGA Professional, with a Call button and the Karen Country Club crest, and the Junior academy on Saturday 19 December to book for KES 2,000.',
  ),
  nextUp: card(
    '/shots/coach/cards/next-up.png',
    1110,
    795,
    'Next up today at 17:30: Short game clinic at Karen Country Club, 6 of 6 booked and 1 still owes, with Open session and Share buttons.',
  ),
  money: card(
    '/shots/coach/cards/money.png',
    1110,
    642,
    'Collected KES 36,100, 79% of what was billed, with KES 9,600 to come and 6 players who owe.',
  ),
  drills: card(
    '/shots/coach/cards/drills.png',
    1110,
    642,
    'Most sent drill: Gate putting, putting for beginners in 15 minutes, sent to 2 players, with Send to a student and Edit buttons.',
  ),
  students: card(
    '/shots/coach/cards/students.png',
    1108,
    715,
    'Your students, sorted by who owes: Mercy Chebet and Tom Ochieng owe KES 2,000, Lucy Nyambura owes KES 1,800.',
  ),
} satisfies Record<string, HomePicture>

/**
 * What you can do in ScoreCaddie, one thing per section, after the hero and the sky card.
 * Every claim is backed by the app (scorecaddie-app/lib) or by the picture beside it.
 */
export const homeSections: HomeSection[] = [
  {
    id: 'handicap',
    layout: 'split',
    side: 'right',
    tone: 'green',
    eyebrow: 'Handicap',
    title: 'Your handicap, kept for you.',
    body: 'Finish a round and your Handicap Index updates, worked out under the World Handicap System from the best 8 of your last 20. See which rounds count, and the one to beat.',
    main: pictures.handicap,
  },
  {
    id: 'scoring',
    layout: 'split',
    side: 'left',
    tone: 'blue',
    eyebrow: 'Scoring',
    title: 'Every shot, counted.',
    body: 'Strokes, putts, fairways and greens, hole by hole. Play on your own, keep a live card with your group, join a friend’s round with a code, or scan a paper card.',
    main: pictures.scoring,
    float: {
      ...pictures.waysToPlay,
      className: 'mx-auto -mt-3 w-[96%] max-w-[440px] sm:-mt-4',
      sizes: '(min-width: 640px) 440px, calc(100vw - 60px)',
    },
  },
  {
    id: 'booking',
    layout: 'centre',
    tone: 'orange',
    eyebrow: 'Booking',
    title: 'Book the tee. Then the table.',
    body: 'Pick your club, a day and a time, and who you’re playing with. Then book a clubhouse table on a plan of the room.',
    pictures: [pictures.teeTime, pictures.clubhouse],
  },
  {
    id: 'practice',
    layout: 'bento',
    eyebrow: 'Practice and stats',
    title: 'Practise. Track. Share.',
    body: 'Range sessions build your yardage book, every round adds to your stats, and the best of it becomes a card to share.',
    tiles: [
      {
        title: 'A yardage book from the range',
        line: 'Log a session and your carries add up, club by club. Drills from your coach are there too.',
        tone: 'teal',
        picture: pictures.range,
      },
      {
        title: 'Stats from every round',
        line: 'Average score, putts and best rounds, and which way they’re heading.',
        tone: 'violet',
        picture: pictures.stats,
      },
      {
        title: 'Cards worth sharing',
        line: 'A round, your stats or your practice, ready for WhatsApp or Instagram.',
        tone: 'orange',
        picture: pictures.shareRound,
        tall: true,
      },
    ],
  },
  {
    id: 'club',
    layout: 'split',
    side: 'right',
    tone: 'green',
    eyebrow: 'Your club',
    title: 'Your club, in your pocket.',
    body: 'See what’s on and enter the next competition, read news from the club office, and carry your member card for the gate or the pro shop.',
    more: { href: '/clubs', text: 'What you get from your club' },
    main: pictures.clubEvents,
    float: {
      ...pictures.memberCard,
      className: '-mt-[140px] w-[170px] self-start sm:-mt-[170px] sm:w-[210px]',
      sizes: '(min-width: 640px) 210px, 170px',
    },
  },
  {
    id: 'reciprocal',
    layout: 'centre',
    tone: 'blue',
    eyebrow: 'Reciprocal play',
    title: 'Play your club’s partners.',
    body: 'Book a tee time at a club your club has a reciprocal agreement with, at the reciprocal rate, and see the visits you have left. A pass comes with the booking: show it at their pro shop.',
    more: { href: '/golfers#reciprocal', text: 'How reciprocal play works' },
    pictures: [pictures.reciprocalPartners, pictures.reciprocalPass],
  },
  {
    id: 'coaching',
    layout: 'split',
    side: 'left',
    tone: 'pink',
    eyebrow: 'Coaching',
    title: 'Find a coach. Book a lesson.',
    body: 'See the coaches and caddies at your club, read a coach’s page, and book a lesson or a place in a group session, priced in KES.',
    main: pictures.coachPage,
  },
  {
    id: 'coach',
    layout: 'panel',
    tone: 'teal',
    eyebrow: 'If you coach',
    title: 'Run your coaching from your phone.',
    body: 'Your sessions and who’s booked, every student and who still owes, and drills you build once and send to anyone. Plus the money in, from M-Pesa, cash and bank.',
    pictures: [pictures.nextUp, pictures.drills, pictures.money, pictures.students],
  },
]

/** Every picture the home sections show, in page order. */
export function homePictures(sections: HomeSection[] = homeSections): HomePicture[] {
  return sections.flatMap((s) => {
    switch (s.layout) {
      case 'split':
        return s.float ? [s.main, s.float] : [s.main]
      case 'bento':
        return s.tiles.map((t) => t.picture)
      default:
        return s.pictures
    }
  })
}

/** The role deep dives, as two quiet links after the last section. */
export const roleLinks = [
  { href: '/golfers', text: 'Everything for golfers' },
  { href: '/coaches', text: 'Everything for coaches' },
] as const

/** Clubs, folded into one quiet line beside the links. */
export const clubsLine = 'Run a club? The ScoreCaddie club dashboard handles the tee sheet, news and events.'

/** A cut-out iPhone with the Today screen modelled in (public/shots), the home hero's subject. */
export type HeroPhone = { src: string; width: number; height: number; alt: string; widthClass: string; sizes: string }

const todayAlt =
  'ScoreCaddie’s Today screen: Handicap Index 12.3, down 0.3 since the last round, low 12.3, with a chart of the last 18 rounds falling to it and buttons to start a round or book a tee time.'

/** The phone on its own, front on (Ian's pick over a hand-held version, 17 Dec). */
export const heroPhone: HeroPhone = {
  src: '/shots/hero-iphone.webp',
  width: 926,
  height: 1894,
  alt: `An iPhone showing ${todayAlt}`,
  widthClass: 'w-[230px] sm:w-[300px] lg:w-[380px]',
  sizes: '(min-width: 1024px) 380px, (min-width: 640px) 300px, 230px',
}
