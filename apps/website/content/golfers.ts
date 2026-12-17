import type { Chapter, Shot } from './types'

/** A whole capture from the golfer app (1206 × 2622). */
const screen = (name: string, alt: string, caption: string): Shot => ({
  src: `/shots/player/${name}`,
  alt,
  caption,
  kind: 'screen',
  width: 1206,
  height: 2622,
})

/** A card cut out of a golfer capture. */
const card = (name: string, width: number, height: number, alt: string, caption: string): Shot => ({
  src: `/shots/player/cards/${name}`,
  alt,
  caption,
  kind: 'card',
  width,
  height,
})

export const golferChapters: Chapter[] = [
  {
    id: 'today',
    title: 'Today and your handicap',
    body: 'Open the app to your day and your Handicap Index, kept under the World Handicap System. The handicap record shows the rounds behind it.',
    tone: 'green',
    layout: 'pair',
    shots: [
      screen(
        'today.webp',
        'The Today screen: good morning, Njeri, Handicap Index 12.3, down 0.3 since the last round, a line of the last 18 rounds, Start round and Book tee time buttons, and the start of This week with a one-week streak.',
        'Your day and your index, first thing.',
      ),
      screen(
        'handicap.webp',
        'The handicap record: index 12.3, down 1.5 since November and the lowest yet, a 2026 chart falling since August, and the best 8 of the last 20 differentials picked out in green.',
        'The rounds behind your index.',
      ),
    ],
  },
  {
    id: 'play',
    title: 'Play a round',
    body: 'Choose your course, read up on each hole, set up the round and score hole by hole. Play with your group, join a round by code, or scan a paper card.',
    tone: 'blue',
    layout: 'mosaic',
    shots: [
      screen(
        'play.webp',
        'The Play tab: start a round at Karen Country Club, last played Sunday 6 December on the green tees, with tiles to book a tee time, see your tee times (the next is Saturday at 07:40 at Karen), join a round by code and start a group round.',
        'Start a round at your club in one tap.',
      ),
      card(
        'played-lately.png',
        1110,
        564,
        'Courses played lately, each with its crest: Muthaiga Golf Club on 14 December, Karen Country Club, the home club, on 6 December, and Royal Nairobi Golf Club on 17 November. The rest of the course list is cropped out.',
        'Or pick a course you played lately.',
      ),
      screen(
        'course.png',
        'Karen Country Club’s course page: par 72, 18 holes, 6,605 yards from the back, a par mix of four par 3s, ten par 4s and four par 5s, the red tees at 5,650 yards, green at 5,935 and yellow at 6,265, the white tees just below, and a Play this course button.',
        'Read up on the course before you tee off.',
      ),
      screen(
        'round-setup.png',
        'Round setup at Karen Country Club: 18 holes, the green tees at 5,935 yards picked, a course handicap of 12 from a 12.3 index, and Brian Mwangi chosen as marker.',
        'Pick your tees and a marker. Your course handicap is worked out for you.',
      ),
      screen(
        'scoring.png',
        'Scoring hole 1 at Karen Country Club: par 4, 340 yards, a 4 entered for a par and 2 putts, fairway hit and green in regulation, and a Next hole button.',
        'Score hole by hole: strokes, putts, fairways and greens.',
      ),
      card(
        'finish-early.png',
        1206,
        942,
        'The Finish early sheet: 2 of 18 holes scored and 10 strokes, one over, with a note that a round with holes missing won’t count toward your handicap or stats, and Keep playing or Finish and save.',
        'Stop early and your scores are kept.',
      ),
    ],
  },
  {
    id: 'book',
    title: 'Book',
    body: 'Book a tee time in four steps, keep track of the tee times you have booked, and book a table at the clubhouse.',
    tone: 'orange',
    layout: 'row',
    shots: [
      screen(
        'tee-time.png',
        'Step 2 of 4 of booking a tee time: Saturday 19 December picked, 70 of 70 slots open, tee times every ten minutes from 06:30, and 07:40 selected.',
        'Pick a day and a time.',
      ),
      screen(
        'book-review.png',
        'Step 4 of 4, Look right?: Karen Country Club on Saturday 19 December at 07:40, playing with Brian Mwangi, a note that green fees are paid at the pro shop, and a Book it button.',
        'Check it over and book it.',
      ),
      screen(
        'tee-times.png',
        'My tee times: Saturday 19 December at 07:40 at Karen Country Club, in 2 days, with Brian Mwangi, and buttons to add it to the calendar or cancel the booking.',
        'Your bookings, ready for your calendar.',
      ),
      screen(
        'table.png',
        'Booking a clubhouse table at Karen Country Club: today at 13:00 for 2 guests, table T4 picked on the terrace floor plan, and a button to book it.',
        'Book a clubhouse table on the floor plan.',
      ),
    ],
  },
  {
    id: 'practise',
    title: 'Practise',
    body: 'Log your range sessions, see how your practice adds up, and work through drills, including the ones your coach sends you.',
    tone: 'teal',
    layout: 'feature',
    shots: [
      screen(
        'range.png',
        'The Range screen: a yardage book of carries from 6 range sessions, driver 237 yards down to sand wedge 93, notes from practice, and the start of Drills for you.',
        'Your yardage book, built from your range sessions.',
      ),
      card(
        'practice-tiles.png',
        1108,
        1127,
        'Practice stats for November and December: 6 sessions, strike quality up from 64% to 67%, 161 balls hit and 3.8 hours practising, each with a small chart. The strike-quality headline above is cropped out.',
        'How your practice adds up.',
      ),
      card(
        'drills-for-you.png',
        780,
        789,
        'A drill card: Clock Face Drill, short game, intermediate, to improve direction control by hitting to clock positions, 20 minutes, with a Start button. The drills beside it are cropped out.',
        'A drill to work through, and how long it takes.',
      ),
    ],
  },
  {
    id: 'stats',
    title: 'Your stats',
    body: 'Every round you play adds to your stats. Look back through your rounds and open any one to see its card.',
    tone: 'violet',
    layout: 'row',
    shots: [
      screen(
        'stats.webp',
        'The Stats tab: Handicap Index 12.3, down 1.7 since August, then tiles for 20 rounds, an average score of 86.8 down from 89.2, 38.2 putts a round and a best round of 82 at Muthaiga.',
        'Every round adds to your stats.',
      ),
      screen(
        'rounds.png',
        'Your rounds: 20 played, a best of 82 and an 86.8 average, a bar for each round since August, and December’s rounds listed by course, each with its crest and score.',
        'Every round you’ve played, month by month.',
      ),
      screen(
        'round.webp',
        'A round at Muthaiga Golf Club on Monday 14 December from the blue tees: 82, 11 over par 71, with 2 birdies or better, 4 pars, 11 bogeys, 1 double bogey or worse, 36 putts, 9 of 14 fairways and 7 greens.',
        'Open any round for its stats and card.',
      ),
    ],
  },
  {
    id: 'club',
    title: 'Your club',
    body: 'Your club’s news, events and members, your member card, the clubhouse menu, competitions and the leaderboard.',
    tone: 'green',
    layout: 'mosaic',
    shots: [
      screen(
        'club.webp',
        'The Club tab for Karen Country Club, 20 members: Overview, Feed, Events and Members, tiles for competitions, pros, the restaurant and the leaderboard, and the next club event, the Monthly Medal on Sunday 20 December.',
        'Your home club in one place.',
      ),
      screen(
        'club-feed.webp',
        'The club feed: a post from the Karen Country Club office saying holes 10 to 12 are closed until Friday while the greens are hollow-tined, with a photo of the green.',
        'News from your club office.',
      ),
      screen(
        'competitions.webp',
        'Competitions: your 2026 season with a best finish of 4th and a 74.0 average net, then the Monthly Medal on Sunday 20 December, KES 1,500, 20 of 28 places taken, and the Captain’s Prize on 10 January.',
        'Enter competitions and follow your season.',
      ),
      card(
        'podium.png',
        1110,
        864,
        'The leaderboard podium for the last 30 days at Karen, best net round, 17 players: James first on net 66, Achieng second on 67 and Kevin third on 70. Your own place below it is cropped out.',
        'See who’s on top at your club.',
      ),
      card(
        'friends-at-club.png',
        1108,
        359,
        'Friends among the members: Achieng, Brian, Faith and Kevin, with handicaps of 12.4, 22.1, 17.3 and 16.2. The rest of the members list is cropped out.',
        'Your friends among the members.',
      ),
      screen(
        'clubhouse-menu.webp',
        'The clubhouse menu: the chef’s pick, a nyama choma platter at KES 2,800, then mains from a tilapia fillet at KES 1,650 to beef stew at KES 1,150.',
        'The clubhouse menu, priced in KES.',
      ),
      screen(
        'member-card.webp',
        'A member card for Karen Country Club: full member Njeri Wambugu, Handicap Index 12.3, member number KCC 2417, member since March 2024, valid until 31 March 2027, with a QR code and a Share card button.',
        'Your member card, for the gate or the pro shop.',
      ),
    ],
  },
  {
    id: 'coaching',
    title: 'Coaching',
    body: 'Find a pro, read their page and book a session with them.',
    tone: 'pink',
    layout: 'row',
    shots: [
      screen(
        'pros.png',
        'Caddies and coaches at Karen Country Club: two caddies at the club now with Book buttons, and coaches Amani Odhiambo at KES 3,500 an hour and Ruth Mutua at KES 2,500.',
        'Find a coach or a caddie at your club.',
      ),
      screen(
        'pro.webp',
        'Coach Amani Odhiambo’s page: PGA Professional, 9 years at Karen CC, the junior academy on Saturday 19 December with 4 places left and a Book button at KES 2,000 for 90 minutes, a 5.0 rating and 120 bookings.',
        'Read a coach’s page.',
      ),
      screen(
        'group-session.png',
        'The junior academy group with Amani Odhiambo: next session Saturday 19 December at 08:00, 4 of 12 places left, for beginners, running 21 November to 16 January at the driving range, and Join at KES 2,000 a session.',
        'Join a group session.',
      ),
    ],
  },
  {
    id: 'you',
    title: 'You',
    body: 'Your profile and photo, the clubs in your bag, friends and friend codes, and the achievements you have earned.',
    tone: 'blue',
    layout: 'mosaic',
    shots: [
      screen(
        'you.webp',
        'The You tab: Njeri Wambugu of Karen Country Club, joined July 2026, handicap 12.3, down 1.5 since November, 20 rounds since August, a one-week streak, and the latest achievement, Lucky 7.',
        'Your profile at a glance.',
      ),
      card(
        'your-game.png',
        1108,
        787,
        'Tiles for your game: handicap record 12.3, the lowest yet, my bag with 13 of 14 clubs, round history with 20 rounds played, and friends, 4 with 1 new request.',
        'Everything about your game, a tap away.',
      ),
      screen(
        'bag.webp',
        'My bag: 13 of 14 clubs and a nudge that one more unlocks Fully Loaded, a longest carry of 238 yards with the driver, and the woods listed with make, model, loft and carry.',
        'Your clubs and what each one carries.',
      ),
      screen(
        'friends.webp',
        'Friends: a request from Grace Njeri, handicap 14.5, with Accept and Decline, then four friends with their latest round and handicap.',
        'Add friends by name or friend code.',
      ),
      screen(
        'friend.webp',
        'Achieng Otieno’s page: friends since August 2026, Handicap Index 12.4, no change after the last round, 10 rounds since September, a best of 80, an 85.4 average and her recent rounds.',
        'See how your friends are playing.',
      ),
      screen(
        'achievements.webp',
        'Achievements: 11 of 63 unlocked and 327 points, the latest, Lucky 7, for seven pars in a row, and three almost there: Fully Loaded, Elite 80 and GIR Master.',
        'Earn achievements as you play.',
      ),
    ],
  },
  {
    id: 'share',
    title: 'Share your golf',
    body: 'Turn a round, your stats, a practice session or your achievements into a card for WhatsApp or Instagram.',
    tone: 'orange',
    layout: 'row',
    shots: [
      screen(
        'share-round.webp',
        'The Share the round sheet: a card for an 82 at Muthaiga Golf Club with the hole-by-hole scores, and a Share button.',
        'A round, as a card.',
      ),
      screen(
        'share-stats.webp',
        'The Share your stats sheet: a card with Handicap Index 12.3 and December so far, rounds, average score, putts and best round, and a Share button.',
        'Your stats, as a card.',
      ),
      screen(
        'share-practice.webp',
        'The Share your practice sheet: a card with 67% strike quality from 161 balls over 6 sessions and strike quality club by club, and a Share button.',
        'Your practice, as a card.',
      ),
      screen(
        'share-achievements.webp',
        'The Share your achievements sheet: a card with 11 of 63 unlocked, 327 points and six achievement badges, and a Share button.',
        'Your achievements, as a card.',
      ),
    ],
  },
]
