import { picturesOf, type FeatureSection, type Picture } from './types'

/** A whole capture from the golfer app (1206 × 2622). */
const screen = (name: string, alt: string): Picture => ({
  src: `/shots/player/${name}`,
  alt,
  kind: 'screen',
  width: 1206,
  height: 2622,
})

/** A card cut out of a golfer capture. */
const card = (name: string, width: number, height: number, alt: string): Picture => ({
  src: `/shots/player/cards/${name}`,
  alt,
  kind: 'card',
  width,
  height,
})

/**
 * /golfers: what you can do in ScoreCaddie, one feature per section, in the order a golfer meets them.
 * Every claim is backed by the app (scorecaddie-app/lib) or by the picture beside it; the people in the
 * pictures are the demo account's made-up names. None of these files is on the home page (tests/content.test.ts).
 */
export const golferSections: FeatureSection[] = [
  {
    id: 'today',
    layout: 'spotlight',
    tone: 'green',
    eyebrow: 'Today and handicap',
    title: 'Your index, first thing.',
    body: 'Open the app and Today shows your Handicap Index, how your last round moved it, and the rounds behind it.',
    pictures: [
      screen(
        'today.webp',
        'The Today screen: good morning, Njeri, Handicap Index 12.3, down 0.3 since the last round, a line of the last 18 rounds, Start round and Book tee time buttons, and the start of This week with a one-week streak.',
      ),
      screen(
        'handicap.webp',
        'The handicap record: index 12.3, down 1.5 since November and the lowest yet, a 2026 chart falling since August, and the best 8 of the last 20 differentials picked out in green.',
      ),
    ],
    points: [
      { title: 'Your day', line: 'Start a round or book a tee time from the top of Today, with your weekly streak below.' },
      { title: 'World Handicap System', line: 'Your index is the average of your best 8 score differentials from your last 20 rounds.' },
      { title: 'The rounds that count', line: 'The handicap record picks out those best 8 in green, under a chart of your year.' },
      { title: 'The number to beat', line: 'It shows the differential to beat to drop one of them out.' },
    ],
  },
  {
    id: 'play',
    layout: 'split',
    side: 'right',
    tone: 'blue',
    eyebrow: 'Play',
    title: 'Your club, one tap away.',
    body: 'The Play tab opens on your home club, with the tees you played last time. Somewhere else today? Pick from the courses you’ve played lately.',
    main: screen(
      'play.webp',
      'The Play tab: start a round at Karen Country Club, last played Sunday 6 December on the green tees, with tiles to book a tee time, see your tee times (the next is Saturday at 07:40 at Karen), join a round by code and start a group round.',
    ),
    float: card(
      'played-lately.png',
      1110,
      564,
      'Courses played lately, each with its crest: Muthaiga Golf Club on 14 December, Karen Country Club, the home club, on 6 December, and Royal Nairobi Golf Club on 17 November. The rest of the course list is cropped out.',
    ),
    points: [
      { title: 'Play your club again', line: 'One tap starts a round at your home club.' },
      { title: 'Courses you played lately', line: 'Each with its crest and the day you last played it.' },
      { title: 'Join a friend’s round', line: 'Scan the code of a round a friend started, or type it in.' },
      { title: 'Score as a group', line: 'Start a group round and keep live cards together.' },
    ],
  },
  {
    id: 'scoring',
    layout: 'strip',
    eyebrow: 'Scoring',
    title: 'Every hole, on the card.',
    body: 'Read up on the course, set up the round, then score each hole as you play it. Kept a paper card instead? Scan it and the scores are read for you.',
    items: [
      {
        title: 'Know the course',
        line: 'Par, length, the par mix and every set of tees with its yardage.',
        picture: screen(
          'course.png',
          'Karen Country Club’s course page: par 72, 18 holes, 6,605 yards from the back, a par mix of four par 3s, ten par 4s and four par 5s, the red tees at 5,650 yards, green at 5,935 and yellow at 6,265, the white tees just below, and a Play this course button.',
        ),
      },
      {
        title: 'Set up in seconds',
        line: 'Pick 18 holes or a nine, your tees and a marker, and your course handicap is worked out from your index.',
        picture: screen(
          'round-setup.png',
          'Round setup at Karen Country Club: 18 holes, the green tees at 5,935 yards picked, a course handicap of 12 from a 12.3 index, and Brian Mwangi chosen as marker.',
        ),
      },
      {
        title: 'Hole by hole',
        line: 'Strokes and putts, and whether you hit the fairway and the green in regulation.',
        picture: screen(
          'scoring.png',
          'Scoring hole 1 at Karen Country Club: par 4, 340 yards, a 4 entered for a par and 2 putts, fairway hit and green in regulation, and a Next hole button.',
        ),
      },
      {
        title: 'Stop early',
        line: 'Your scores are saved, though a round with holes missing won’t count toward your handicap or stats.',
        picture: card(
          'finish-early.png',
          1206,
          942,
          'The Finish early sheet: 2 of 18 holes scored and 10 strokes, one over, with a note that a round with holes missing won’t count toward your handicap or stats, and Keep playing or Finish and save.',
        ),
      },
    ],
  },
  {
    id: 'stats',
    layout: 'stage',
    tone: 'violet',
    eyebrow: 'Stats',
    title: 'Every round adds up.',
    body: 'Each round you finish feeds your stats, so you can see what’s getting better and what isn’t.',
    items: [
      {
        title: 'Your numbers',
        line: 'Rounds, average score, putts a round and your best round, each with its trend.',
        picture: screen(
          'stats.webp',
          'The Stats tab: Handicap Index 12.3, down 1.7 since August, then tiles for 20 rounds, an average score of 86.8 down from 89.2, 38.2 putts a round and a best round of 82 at Muthaiga.',
        ),
      },
      {
        title: 'Your rounds',
        line: 'Your last 20 rounds as bars against your average, then each one month by month.',
        picture: screen(
          'rounds.png',
          'Your rounds: 20 played, a best of 82 and an 86.8 average, a bar for each round since August, and December’s rounds listed by course, each with its crest and score.',
        ),
      },
      {
        title: 'Any round, opened',
        line: 'Birdies, pars and bogeys, putts, fairways and greens, then the card hole by hole.',
        picture: screen(
          'round.webp',
          'A round at Muthaiga Golf Club on Monday 14 December from the blue tees: 82, 11 over par 71, with 2 birdies or better, 4 pars, 11 bogeys, 1 double bogey or worse, 36 putts, 9 of 14 fairways and 7 greens.',
        ),
      },
    ],
  },
  {
    id: 'practice',
    layout: 'split',
    side: 'left',
    tone: 'teal',
    eyebrow: 'Practice',
    title: 'Know your carries.',
    body: 'Log a range session one ball at a time. ScoreCaddie builds your yardage book from it and shows how your practice is going.',
    main: screen(
      'range.png',
      'The Range screen: a yardage book of carries from 6 range sessions, driver 237 yards down to sand wedge 93, notes from practice, and the start of Drills for you.',
    ),
    beside: [
      card(
        'practice-tiles.png',
        1108,
        1127,
        'Practice stats for November and December: 6 sessions, strike quality up from 64% to 67%, 161 balls hit and 3.8 hours practising, each with a small chart. The strike-quality headline above is cropped out.',
      ),
      card(
        'drills-for-you.png',
        780,
        789,
        'A drill card: Clock Face Drill, short game, intermediate, to improve direction control by hitting to clock positions, 20 minutes, with a Start button. The drills beside it are cropped out.',
      ),
    ],
    points: [
      { title: 'A yardage book', line: 'Your carry with every club, driver to sand wedge, from your range sessions.' },
      { title: 'Notes for next time', line: 'Write down a swing thought, or a note on a course and one of its holes.' },
      { title: 'Practice stats', line: 'Sessions, balls hit, hours and strike quality, month on month.' },
      { title: 'Drills, and your coach’s', line: 'Start a drill with its level and time, including the ones your coach sends you.' },
    ],
  },
  {
    id: 'booking',
    layout: 'strip',
    tone: 'orange',
    eyebrow: 'Booking',
    title: 'A tee time in four steps.',
    body: 'Choose the club, the day and time, and who’s playing, then check it over. Your bookings wait in My tee times, and a clubhouse table is a few taps more.',
    items: [
      {
        title: 'Pick a time',
        line: 'Every tee time open that day, with the spots left in each.',
        picture: screen(
          'tee-time.png',
          'Step 2 of 4 of booking a tee time: Saturday 19 December picked, 70 of 70 slots open, tee times every ten minutes from 06:30, and 07:40 selected.',
        ),
      },
      {
        title: 'Check it over',
        line: 'Club, day, time and players on one page before you book. Green fees are paid at the pro shop.',
        picture: screen(
          'book-review.png',
          'Step 4 of 4, Look right?: Karen Country Club on Saturday 19 December at 07:40, playing with Brian Mwangi, a note that green fees are paid at the pro shop, and a Book it button.',
        ),
      },
      {
        title: 'Your tee times',
        line: 'Add a booking to your calendar, or cancel it.',
        picture: screen(
          'tee-times.png',
          'My tee times: Saturday 19 December at 07:40 at Karen Country Club, in 2 days, with Brian Mwangi, and buttons to add it to the calendar or cancel the booking.',
        ),
      },
      {
        title: 'A table for after',
        line: 'Pick a time, the terrace or the dining room, and your table on the floor plan.',
        picture: screen(
          'table.png',
          'Booking a clubhouse table at Karen Country Club: today at 13:00 for 2 guests, table T4 picked on the terrace floor plan, and a button to book it.',
        ),
      },
    ],
  },
  {
    id: 'reciprocal',
    layout: 'bento',
    eyebrow: 'Reciprocal play',
    title: 'Play your club’s partner courses.',
    body: 'When your club has reciprocal partners, book their tee times in the app at the reciprocal rate. A pass comes with the booking, and you pay at their pro shop.',
    tiles: [
      {
        title: 'The rate as you book',
        line: 'A partner club shows your reciprocal rate and the visits you have left.',
        tone: 'green',
        picture: screen(
          'reciprocal-rate.png',
          'Step 2 of 4 of booking a tee time at Sigona Golf Club: reciprocal KSh 1,500 with 2 visits left this month, as a partner of Karen Country Club, no reciprocal visitors on Wednesdays, and Friday 18 December picked with tee times from 06:30.',
        ),
      },
      {
        title: 'A pass for the pro shop',
        line: 'A QR code to scan and a code to read out, with your handicap and home club.',
        tone: 'teal',
        picture: screen(
          'reciprocal-pass.png',
          'A reciprocal pass to show at the Sigona Golf Club pro shop, marked Ready: Njeri Wambugu on Tuesday 22 December at 07:10, 18 holes, KSh 1,500 at the pro shop, Handicap Index 12.3, home club Karen Country Club, with a QR code and the code S3X 5SZ.',
        ),
      },
      {
        title: 'In My tee times',
        line: 'Each booking at a partner carries its pass. Cancel the booking and the visit doesn’t count.',
        tone: 'orange',
        picture: screen(
          'reciprocal-tee-times.png',
          'My tee times: Saturday 19 December at 07:30 at Muthaiga Golf Club, waiting for Karen Country Club, KSh 2,500 at the pro shop, and Tuesday 22 December at 07:10 at Sigona Golf Club with its reciprocal pass ready to show.',
        ),
      },
      {
        title: 'When your club checks first',
        line: 'Some clubs approve each pass. Yours waits for them, and the QR code shows once they approve it.',
        tone: 'violet',
        picture: screen(
          'reciprocal-approval.png',
          'A reciprocal pass for Muthaiga Golf Club marked Needs approval: Saturday 19 December at 07:30, KSh 2,500 at the pro shop, waiting for Karen Country Club, which checks reciprocal passes for Muthaiga, with a Cancel pass button.',
        ),
      },
    ],
  },
  {
    id: 'club',
    layout: 'stage',
    tone: 'green',
    eyebrow: 'Your club',
    title: 'Everything at your club.',
    body: 'Your home club has its own tab: news from the office, events, members, the clubhouse menu and your member card.',
    items: [
      {
        title: 'One tab',
        line: 'Overview, feed, events and members, with competitions, pros, the restaurant and the leaderboard.',
        picture: screen(
          'club.webp',
          'The Club tab for Karen Country Club, 20 members: Overview, Feed, Events and Members, tiles for competitions, pros, the restaurant and the leaderboard, and the next club event, the Monthly Medal on Sunday 20 December.',
        ),
      },
      {
        title: 'News from the office',
        line: 'Course work, closures and notices, posted by the club.',
        picture: screen(
          'club-feed.webp',
          'The club feed: a post from the Karen Country Club office saying holes 10 to 12 are closed until Friday while the greens are hollow-tined, with a photo of the green.',
        ),
      },
      {
        title: 'The clubhouse menu',
        line: 'The chef’s pick and every dish, priced in KES.',
        picture: screen(
          'clubhouse-menu.webp',
          'The clubhouse menu: the chef’s pick, a nyama choma platter at KES 2,800, then mains from a tilapia fillet at KES 1,650 to beef stew at KES 1,150.',
        ),
      },
      {
        title: 'Your member card',
        line: 'Your number and a QR code, to show at the gate or the pro shop.',
        picture: screen(
          'member-card.webp',
          'A member card for Karen Country Club: full member Njeri Wambugu, Handicap Index 12.3, member number KCC 2417, member since March 2024, valid until 31 March 2027, with a QR code and a Share card button.',
        ),
      },
    ],
  },
  {
    id: 'competitions',
    layout: 'split',
    side: 'right',
    tone: 'orange',
    eyebrow: 'Competitions',
    title: 'Enter the medal from your phone.',
    body: 'See what’s coming up at your club, enter and pay by M-Pesa, then follow how your season is going.',
    main: screen(
      'competitions.webp',
      'Competitions: your 2026 season with a best finish of 4th and a 74.0 average net, then the Monthly Medal on Sunday 20 December, KES 1,500, 20 of 28 places taken, and the Captain’s Prize on 10 January.',
    ),
    float: card(
      'podium.png',
      1110,
      864,
      'The leaderboard podium for the last 30 days at Karen, best net round, 17 players: James first on net 66, Achieng second on 67 and Kevin third on 70. Your own place below it is cropped out.',
    ),
    points: [
      { title: 'Coming up', line: 'Each competition with its date, entry fee in KES and the places left.' },
      { title: 'Enter and pay', line: 'Choose your tees and preferred start, and pay the entry by M-Pesa.' },
      { title: 'Your season', line: 'Your best finish and average net score this year.' },
      { title: 'The leaderboard', line: 'Best net or gross rounds at your club, among friends or across Kenya, by week, month or all time.' },
    ],
  },
  {
    id: 'coaching',
    layout: 'spotlight',
    tone: 'pink',
    eyebrow: 'Coaching',
    title: 'Find a coach. Book a session.',
    body: 'See the coaches and caddies at your club, what they teach and what they charge, and book in a few taps.',
    pictures: [
      screen(
        'pros.png',
        'Caddies and coaches at Karen Country Club: two caddies at the club now with Book buttons, and coaches Amani Odhiambo at KES 3,500 an hour and Ruth Mutua at KES 2,500.',
      ),
      screen(
        'pro.webp',
        'Coach Amani Odhiambo’s page: PGA Professional, 9 years at Karen CC, the junior academy on Saturday 19 December with 4 places left and a Book button at KES 2,000 for 90 minutes, a 5.0 rating and 120 bookings.',
      ),
      screen(
        'group-session.png',
        'The junior academy group with Amani Odhiambo: next session Saturday 19 December at 08:00, 4 of 12 places left, for beginners, running 21 November to 16 January at the driving range, and Join at KES 2,000 a session.',
      ),
    ],
    points: [
      { title: 'Who’s at the club', line: 'Caddies signed in today, and each coach with what they teach and their rate an hour.' },
      { title: 'A coach’s page', line: 'Their experience, rating and bookings, and a button to call them.' },
      { title: 'Group sessions', line: 'When it runs, the level, the places left and what you’ll work on.' },
      { title: 'Pay your way', line: 'Pay the coach by M-Pesa or in cash.' },
    ],
  },
  {
    id: 'you',
    layout: 'bento',
    eyebrow: 'You',
    title: 'All about your game.',
    body: 'Your profile, your bag and your achievements, with the numbers that matter on top.',
    tiles: [
      {
        title: 'Your profile',
        line: 'Your handicap, rounds and streak, and your member card a tap away.',
        tone: 'blue',
        picture: screen(
          'you.webp',
          'The You tab: Njeri Wambugu of Karen Country Club, joined July 2026, handicap 12.3, down 1.5 since November, 20 rounds since August, a one-week streak, and the latest achievement, Lucky 7.',
        ),
      },
      {
        title: 'Shortcuts to your game',
        line: 'Your handicap record, bag, round history and friends, one tap each.',
        tone: 'green',
        picture: card(
          'your-game.png',
          1108,
          787,
          'Tiles for your game: handicap record 12.3, the lowest yet, my bag with 13 of 14 clubs, round history with 20 rounds played, and friends, 4 with 1 new request.',
        ),
      },
      {
        title: 'Your bag',
        line: 'Up to 14 clubs with make, model, loft and carry, and the gaps between them.',
        tone: 'teal',
        picture: screen(
          'bag.webp',
          'My bag: 13 of 14 clubs and a nudge that one more unlocks Fully Loaded, a longest carry of 238 yards with the driver, and the woods listed with make, model, loft and carry.',
        ),
      },
      {
        title: 'Achievements',
        line: 'Badges and points to earn as you play, and the ones you’re closest to.',
        tone: 'violet',
        picture: screen(
          'achievements.webp',
          'Achievements: 11 of 63 unlocked and 327 points, the latest, Lucky 7, for seven pars in a row, and three almost there: Fully Loaded, Elite 80 and GIR Master.',
        ),
      },
    ],
  },
  {
    id: 'friends',
    layout: 'stage',
    tone: 'blue',
    eyebrow: 'Friends',
    title: 'See how your friends are playing.',
    body: 'Add friends by name or friend code, then follow their handicaps and rounds.',
    items: [
      {
        title: 'Add friends',
        line: 'Search by name, or scan or type a friend’s code.',
        picture: screen(
          'friends.webp',
          'Friends: a request from Grace Njeri, handicap 14.5, with Accept and Decline, then four friends with their latest round and handicap.',
        ),
      },
      {
        title: 'Their game',
        line: 'A friend’s index, rounds, best and average, and their latest rounds.',
        picture: screen(
          'friend.webp',
          'Achieng Otieno’s page: friends since August 2026, Handicap Index 12.4, no change after the last round, 10 rounds since September, a best of 80, an 85.4 average and her recent rounds.',
        ),
      },
      {
        title: 'At your club',
        line: 'Your friends among the members, with their handicaps.',
        picture: card(
          'friends-at-club.png',
          1108,
          359,
          'Friends among the members: Achieng, Brian, Faith and Kevin, with handicaps of 12.4, 22.1, 17.3 and 16.2. The rest of the members list is cropped out.',
        ),
      },
    ],
  },
  {
    id: 'share',
    layout: 'strip',
    tone: 'pink',
    eyebrow: 'Share',
    title: 'Show off the good ones.',
    body: 'Turn a round, your stats, a practice session or your achievements into a card sized for Stories, ready for WhatsApp or Instagram.',
    items: [
      {
        title: 'A round',
        line: 'Your score, the course and every hole.',
        picture: screen('share-round.webp', 'The Share the round sheet: a card for an 82 at Muthaiga Golf Club with the hole-by-hole scores, and a Share button.'),
      },
      {
        title: 'Your stats',
        line: 'Your index, then the month’s rounds, average, putts and best round.',
        picture: screen(
          'share-stats.webp',
          'The Share your stats sheet: a card with Handicap Index 12.3 and December so far, rounds, average score, putts and best round, and a Share button.',
        ),
      },
      {
        title: 'Your practice',
        line: 'Strike quality, balls hit and how each club is striking.',
        picture: screen(
          'share-practice.webp',
          'The Share your practice sheet: a card with 67% strike quality from 161 balls over 6 sessions and strike quality club by club, and a Share button.',
        ),
      },
      {
        title: 'Your achievements',
        line: 'How many you’ve unlocked, your points and your badges.',
        picture: screen(
          'share-achievements.webp',
          'The Share your achievements sheet: a card with 11 of 63 unlocked, 327 points and six achievement badges, and a Share button.',
        ),
      },
    ],
  },
]

/** Every picture on /golfers, in page order. */
export function golferPictures(): Picture[] {
  return golferSections.flatMap(picturesOf)
}
