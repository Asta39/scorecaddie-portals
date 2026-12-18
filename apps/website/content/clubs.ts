import { picturesOf, type FeatureSection, type Panel, type Picture } from './types'

/** A whole capture from the golfer app (1206 × 2622). */
const screen = (name: string, alt: string): Picture => ({
  src: `/shots/club/${name}`,
  alt,
  kind: 'screen',
  width: 1206,
  height: 2622,
})

/** A card cut out of a golfer capture. */
const card = (name: string, width: number, height: number, alt: string): Picture => ({
  src: `/shots/club/cards/${name}`,
  alt,
  kind: 'card',
  width,
  height,
})

/** A piece of the club dashboard: a desktop page captured at 2x in its demo mode, so its CSS size is half the file's. */
const panel = (name: string, width: number, height: number, label: string, alt: string, from?: string): Panel => ({
  src: `/shots/club/dashboard/${name}`,
  alt,
  kind: 'panel',
  width,
  height,
  label,
  ...(from ? { from } : {}),
})

/**
 * /clubs: what a golfer gets when their club is on ScoreCaddie, one feature per section, each app picture over
 * the piece of the club dashboard (scorecaddie-portals/apps/club-admin) that feeds it. Every claim is backed by
 * both sides' code: the app's lib/screens and lib/providers, the dashboard's app/(dashboard) pages. The people
 * and the club in the pictures are the made-up demo Karen Country Club; the copy names no club.
 * None of these files is on the home page, /golfers or /coaches (tests/clubs-page.test.ts).
 */
export const clubSections: FeatureSection[] = [
  {
    id: 'join',
    layout: 'paired',
    side: 'right',
    tone: 'green',
    eyebrow: 'Joining',
    title: 'Join your club in the app.',
    body: 'Sign up with the email your club has for you and you’re in as a member. Not on its list? Ask to join, and the club office lets you in.',
    main: screen(
      'club-members.webp',
      'The Club tab for Karen Country Club on its Members tab: 20 members, a search box, friends at the club (Achieng, Brian, Faith and Kevin with their handicaps) and the start of the A to Z list of all members.',
    ),
    panels: [
      panel(
        'join-requests.webp',
        2124,
        352,
        'Join requests wait here for the office',
        'The dashboard’s join requests: Daniel Mbugua, handicap 18.4, asked on 16 December, and Irene Chepkoech, 26.0, asked on 15 December, each with Approve and Reject buttons.',
      ),
    ],
    points: [
      { title: 'On the roster? You’re in', line: 'If your club has your email on its member roster, you join as a member when you sign up, your Handicap Index filled in.' },
      { title: 'Not yet? Ask', line: 'Pick your club and ask to join. The office approves you from its dashboard.' },
      { title: 'Everyone at the club', line: 'Search the members, see which friends are there and add new ones.' },
    ],
  },
  {
    id: 'news',
    layout: 'paired',
    side: 'left',
    tone: 'blue',
    eyebrow: 'News',
    title: 'Straight from the office.',
    body: 'When the club office publishes a post, it’s in your club’s feed. So is every competition the club sets up.',
    main: card(
      'feed-post.png',
      1110,
      589,
      'A post in the club feed from the Karen Country Club office, 2 hours ago: holes 10 to 12 are closed until Friday while the greens are hollow-tined, and the back nine plays as a six-hole loop from the 13th tee.',
    ),
    panels: [
      panel(
        'news-compose.webp',
        1780,
        532,
        'The office writes a post here',
        'The dashboard’s Create New Post form: the title “Monthly Medal entries close Saturday at 18:00”, the type set to announcement, a message saying 20 have entered and tee times come with the start sheet on Saturday evening, and a Publish Post button.',
      ),
    ],
    points: [
      { title: 'Notices', line: 'Announcements, fixture updates and results, posted by your club.' },
      { title: 'Competitions too', line: 'A competition the club sets up shows in the feed as well.' },
      { title: 'Say something back', line: 'React to a post with an emoji.' },
    ],
  },
  {
    id: 'competitions',
    layout: 'paired',
    side: 'right',
    tone: 'orange',
    eyebrow: 'Competitions',
    title: 'The medal, start to finish.',
    body: 'Your club sets each competition up in its dashboard. You enter in the app, and your tee time and the results come back to it.',
    main: screen(
      'club-event.png',
      'The club overview: the next club event, the Monthly Medal on Sunday 20 December, stroke play from 07:30, 20 entered and entries closing Saturday at 18:00, with Enter and Details buttons, then the latest result, the November Medal podium: Kevin first on net 68, Achieng second on 69 and Brian third on 70.',
    ),
    panels: [
      panel(
        'start-sheet.webp',
        1834,
        1074,
        'The office publishes the start sheet here',
        'The dashboard’s published start sheet for the Monthly Medal: four-balls off the 1st tee, the first group at 07:30 and the second at 07:39, each player with a handicap index and a playing handicap.',
      ),
      panel(
        'results.webp',
        1904,
        712,
        'And enters the results here',
        'The dashboard’s leaderboard for the November Medal, all final: Kevin Kiprop first, gross 84 and net 68, Achieng Otieno net 69, Brian Mwangi net 70 and Wanjiru Kamau net 71.',
      ),
    ],
    points: [
      { title: 'Set up by the club', line: 'The format, the day, the entry fee and when entries close.' },
      { title: 'Enter and pay', line: 'Choose your tees and pay the entry by M-Pesa. The office sees who’s in and who’s paid.' },
      { title: 'Your tee time', line: 'Once the start sheet is published, you see when you tee off and from which hole.' },
      { title: 'The results', line: 'The office enters the cards, and the podium shows on your club’s page.' },
    ],
  },
  {
    id: 'tee-times',
    layout: 'paired',
    side: 'left',
    tone: 'teal',
    eyebrow: 'Tee times',
    title: 'The times your club opens.',
    body: 'Your club sets its tee times in the dashboard. The app shows you what’s still free, and your booking goes on the club’s tee sheet.',
    main: screen(
      'book-club.png',
      'Step 1 of 4 of booking a tee time, Where are you playing?: the home club, Karen Country Club, picked, this Saturday 0% full and the next open times today at 12:20, Friday at 06:30 and Saturday at 06:30, then other clubs, Eldoret, Limuru and Mombasa, each with its crest.',
    ),
    panels: [
      panel(
        'tee-settings.webp',
        1324,
        544,
        'The club sets the times here',
        'The dashboard’s tee time settings: a 10-minute interval, the first tee time at 06:30, the last at 4:00 pm, and up to 4 players a group.',
      ),
      panel(
        'tee-sheet.webp',
        1712,
        1210,
        'Your booking lands on the tee sheet',
        'The dashboard’s daily tee sheet for 19 December from 06:30 to 07:50: players in each slot with their handicaps, open places marked Available, and Njeri Wambugu and Brian Mwangi at 07:40. The fourth column is cropped out.',
      ),
    ],
    points: [
      { title: 'Set by the club', line: 'How far apart tee times are, the first and last of the day, and how many play in a group.' },
      { title: 'Closed means closed', line: 'When the office blocks a time, it shows as closed, with the reason it gives.' },
      { title: 'On the tee sheet', line: 'Your booking and who you’re playing with go on the club’s daily tee sheet.' },
    ],
  },
  {
    id: 'clubhouse',
    layout: 'paired',
    side: 'right',
    tone: 'violet',
    eyebrow: 'Clubhouse',
    title: 'Lunch after your round, sorted.',
    body: 'The clubhouse keeps its menu and tables in the dashboard. You see what’s cooking and book a free table in the app.',
    main: screen(
      'clubhouse.webp',
      'The clubhouse at Karen Country Club: lunch today with 6 of 8 tables free at 13:00, the terrace or the dining room, 13:00 or 13:30 and a Choose your table button, then From the kitchen: the chef’s pick, a nyama choma platter at KES 2,800, and a new passion fruit cheesecake at KES 700.',
    ),
    panels: [
      panel(
        'menu.webp',
        2256,
        750,
        'The kitchen keeps the menu here',
        'The dashboard’s dishes, shown to players in the app: a samosa trio at KES 650, tilapia fillet at KES 1,650 and the club burger at KES 1,450, each marked Available, with an Add Dish button.',
      ),
      panel(
        'tables.webp',
        1498,
        672,
        'And the tables here',
        'The dashboard’s tables on the terrace: T1, rectangular for 2, T2, round for 4, T4, round for 4, T5, rectangular for 2, T7, rectangular for 2, and T8, round for 4, each active. The third column is cropped out.',
      ),
    ],
    points: [
      { title: 'What’s on', line: 'Every dish the kitchen has on, priced in KES, with the chef’s pick and what’s new.' },
      { title: 'Off is off', line: 'When the kitchen marks a dish as off, it leaves the menu in the app.' },
      { title: 'Full menus', line: 'Menus the clubhouse uploads as PDFs open in the app.' },
      { title: 'Your table', line: 'Pick a free table where the clubhouse takes bookings. It goes on the clubhouse’s reservations list.' },
    ],
  },
  {
    id: 'caddies',
    layout: 'paired',
    side: 'left',
    tone: 'green',
    eyebrow: 'Caddies',
    title: 'See who’s in today.',
    body: 'When the caddie master checks a caddie in on the dashboard, they show in the app as at the club now.',
    main: card(
      'caddies-in.png',
      1146,
      625,
      'At the club now, Thursday 17 December: Peter and David, both caddies, each with a Book button.',
    ),
    panels: [
      panel(
        'caddie-roster.webp',
        1474,
        848,
        'The caddie master checks them in here',
        'The dashboard’s weekly roster from Monday 14 December: each caddie’s times in and out to Thursday, with Alex Kiptoo, Daniel Kibet and David Kiplagat in on Thursday and Charles Njuguna absent. The rest of the week is cropped out.',
      ),
    ],
    points: [
      { title: 'At the club now', line: 'Caddies checked in today who haven’t checked out.' },
      { title: 'Their level', line: 'Expert or experienced, from the level the club gives each caddie.' },
      { title: 'Book one', line: 'Tap Book to open a caddie’s page.' },
    ],
  },
  {
    id: 'reciprocal',
    layout: 'paired',
    side: 'right',
    tone: 'blue',
    eyebrow: 'Reciprocal play',
    title: 'Your membership travels.',
    body: 'When your club agrees reciprocal play with another club on ScoreCaddie, the partner shows on your club’s page with its rate. Book its tee time in the app and a pass comes with the booking.',
    main: card(
      'reciprocal-clubs.png',
      1110,
      375,
      'Reciprocal clubs on the club page, each with its crest: Muthaiga Golf Club, KSh 2,500, 2 visits a month, 18 km away, and Sigona Golf Club, KSh 1,500, 2 visits a month, 15 km away. The rest of the list is cropped out.',
    ),
    panels: [
      panel(
        'reciprocal-terms.png',
        1287,
        1241,
        'Each club sets the terms for its partners’ members here',
        'The dashboard’s reciprocal terms for Sigona Golf Club members at Karen Country Club: KSh 2,000 for 18 holes and KSh 1,200 for 9, 2 visits a month, booking up to 7 days ahead, full members welcome, Saturdays blocked, no handicap certificate needed, visitors may bring guests, and a Save terms button.',
        'From each club’s dashboard',
      ),
      panel(
        'reciprocal-requests.png',
        2262,
        182,
        'Your club approves a pass here, when it checks each one',
        'A pass waiting for the club’s approval: Kevin Ochieng, Muthaiga Golf Club on Monday 21 December, 18 holes, KSh 2,500, full member paid until 31 March, in good standing, with Approve and Decline buttons.',
      ),
      panel(
        'reciprocal-checkin.png',
        1176,
        741,
        'The pro shop scans your pass or types its code here',
        'A visitor’s pass looked up at check-in: Wilson Kiprotich from Sigona Golf Club, in good standing, full member, Handicap Index 14.2 as of 17 December, booked for Friday 18 December, 18 holes, 1 of 2 visits used this period, KSh 2,000 due at the shop, and a Check in button.',
        'From the partner club’s dashboard',
      ),
    ],
    points: [
      { title: 'Agreed by both clubs', line: 'Both clubs accept the partnership, and each sets its own terms for the other’s members.' },
      { title: 'Your rate and visits', line: 'The reciprocal fee, and how many visits you have left, show as you book.' },
      { title: 'Your club’s OK', line: 'Your club issues passes straight away, or checks each one from its dashboard first.' },
      { title: 'At the pro shop', line: 'The partner checks your pass and that you’re a member in good standing. You pay there.' },
    ],
  },
]

/** Every picture on /clubs, in page order. */
export function clubPictures(): Picture[] {
  return clubSections.flatMap(picturesOf)
}

/** Where each part of your club's page comes from: its name in the app, and the dashboard page the office keeps it on. */
export const clubSources = [
  { app: 'Members', dashboard: 'Members' },
  { app: 'Feed', dashboard: 'News Feed' },
  { app: 'Events and competitions', dashboard: 'Competitions' },
  { app: 'Tee times', dashboard: 'Tee Times' },
  { app: 'Clubhouse menu and tables', dashboard: 'Restaurant' },
  { app: 'Caddies at the club now', dashboard: 'Weekly Roster' },
  { app: 'Reciprocal clubs', dashboard: 'Reciprocal › Partners' },
  { app: 'Pass approvals', dashboard: 'Reciprocal › Requests' },
] as const
