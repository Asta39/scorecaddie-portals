import { picturesOf, type FeatureSection, type Picture } from './types'

/** A whole capture from the coach app (1206 × 2622). */
const screen = (name: string, alt: string): Picture => ({
  src: `/shots/coach/${name}`,
  alt,
  kind: 'screen',
  width: 1206,
  height: 2622,
})

/** A card cut out of a coach capture. */
const card = (name: string, width: number, height: number, alt: string): Picture => ({
  src: `/shots/coach/cards/${name}`,
  alt,
  kind: 'card',
  width,
  height,
})

/**
 * /coaches: what a coach can do in ScoreCaddie, one feature per section, in the order a coach's day runs:
 * Today, then setting up a session, running it, the students who book, drills, money, the page golfers
 * book from, and sharing. Every claim is backed by the app (scorecaddie-app/lib/screens/provider and
 * screens/marketplace) or by the picture beside it; the people in the pictures are the demo account's
 * made-up names. None of these files is on the home page or /golfers (tests/coaches-page.test.ts).
 */
export const coachSections: FeatureSection[] = [
  {
    id: 'today',
    layout: 'split',
    side: 'right',
    tone: 'teal',
    eyebrow: 'Today',
    title: 'Your next session, first.',
    body: 'Open the app and Today leads with the session coming up, then your week and the money in so far.',
    main: screen(
      'today.webp',
      'The coach’s Today screen for Thursday 17 December: next up at 17:30, a short game clinic at Karen Country Club, 6 of 6 booked and 1 still owing, with Open session and Share, then Taking bookings switched on, so players can book, and the week’s numbers.',
    ),
    beside: [
      card(
        'week.png',
        1110,
        306,
        'The week in numbers: 5 sessions this week, 12 students with 10 new in 30 days, a 5.0 rating, and 412 views of your page.',
      ),
      card(
        'today-money.png',
        1110,
        526,
        'Money on Today: KES 36,100 collected so far, M-Pesa 28,600, cash 7,500 and bank 0, and 6 students owing KES 9,600, with a Record button.',
      ),
    ],
    points: [
      { title: 'Next up', line: 'The time, the club, who’s booked and who still owes, with Open session and Share.' },
      { title: 'Taking bookings', line: 'One switch. Turn it off and you’re hidden from new bookings.' },
      { title: 'Your week', line: 'Sessions this week, your students and how many joined in 30 days, your rating and page views.' },
      { title: 'Money so far', line: 'Collected by M-Pesa, cash and bank, and how many students still owe.' },
    ],
  },
  {
    id: 'sessions',
    layout: 'stage',
    tone: 'green',
    eyebrow: 'Sessions',
    title: 'Publish a session. Let players book it.',
    body: 'Name it, set the type, the price, the club and the days it runs. Players see it as soon as you publish.',
    items: [
      {
        title: 'Set it up',
        line: 'Group, 1-on-1, clinic or camp, for up to 40 players, at a price in KES for each session.',
        picture: screen(
          'session-new.png',
          'The New session form: a name, what you’ll cover, the type (group, 1-on-1, clinic or camp) and how many players, with a Publish session button.',
        ),
      },
      {
        title: 'Every session, one list',
        line: 'Running, past and cancelled, with the seats filled, your students and what’s owed.',
        picture: screen(
          'sessions.webp',
          'Sessions: 4 running with 19 of 27 seats filled, today’s short game clinic at 17:30 full with 5 paid, totals of 12 students and KES 9.6k owed, and the running sessions listed below.',
        ),
      },
    ],
  },
  {
    id: 'roll-call',
    layout: 'split',
    side: 'left',
    tone: 'blue',
    eyebrow: 'Roll call',
    title: 'Start the session. Take the roll.',
    body: 'Open today’s session and tap Start. Your players hear you’re on, and the roll opens.',
    main: screen(
      'session.webp',
      'The short game clinic, Tuesdays and Thursdays 17:30 to 18:30: today it starts at 17:30 with Start session and Share, 6 of 6 booked, 5 paid with KES 1,000 due, week 3 of 4, and the last roll below.',
    ),
    float: card(
      'roll.png',
      1110,
      1132,
      'The last roll call: Kevin, Brian, Tom, Joseph and Samuel ticked as here, Samuel owing KES 1,000, and Brian Mwangi not here. The heading above it is cropped out.',
    ),
    points: [
      { title: 'Tap who’s here', line: 'Mark each player as they arrive. The roll locks when you end the session.' },
      { title: 'Who owes, on the roll', line: 'Anyone who hasn’t paid shows what they owe, right by their name.' },
      { title: 'Booked, paid, week', line: 'How many booked, how many paid and what’s due, and which week of the run it is.' },
      { title: 'Every date', line: 'Each date the session runs, added to your calendar in a tap.' },
    ],
  },
  {
    id: 'students',
    layout: 'spotlight',
    tone: 'orange',
    eyebrow: 'Students',
    title: 'Everyone you coach, and how they’re playing.',
    body: 'Players show up here when they book one of your sessions. Open one to see what they owe and how their game is going.',
    pictures: [
      screen(
        'students.webp',
        'Students: 12 students and 6 still owing, KES 9,600 owed in all with the oldest 22 days, and each student with their session and what they owe.',
      ),
      screen(
        'student.webp',
        'Student Mercy Chebet: owes KES 2,000 for the junior academy since 29 November, with Record payment, Send drill, Call and WhatsApp, her game (a 26.5 index, a 101.5 average over 28 rounds, best 96) and the sessions she has booked.',
      ),
    ],
    points: [
      { title: 'Who owes, first', line: 'Sorted by who owes, with the total still owed and how long the oldest has waited.' },
      { title: 'Find anyone', line: 'Search by name or session, or show only who owes or who’s paid up.' },
      { title: 'Their game', line: 'Their Handicap Index, average score and best round, from the rounds they play.' },
      { title: 'A tap away', line: 'Record a payment, send a drill, or call or WhatsApp them from their page.' },
    ],
  },
  {
    id: 'drills',
    layout: 'strip',
    tone: 'violet',
    eyebrow: 'Drills',
    title: 'Build a drill once. Send it to anyone.',
    body: 'Write it up with its steps, then send it to any of your students to practise between sessions.',
    items: [
      {
        title: 'Build it',
        line: 'A name, what it trains, the area, the level and how long it takes.',
        picture: screen(
          'drill-builder.png',
          'Editing the Gate putting drill: its name, what it trains, the area set to putting and the level to beginner, with Save changes.',
        ),
      },
      {
        title: 'Step by step',
        line: 'What to do in each step and how many balls, added up for you.',
        picture: screen(
          'drill-steps.png',
          'The drill’s steps, 3 steps and 30 balls: set a gate 1 metre from the hole, move it back to 2 metres, then finish with 10 in a row from 1 metre, and Add a step.',
        ),
      },
      {
        title: 'Send it',
        line: 'Pick a drill from a student’s page. It shows up in their practice as from you.',
        picture: screen(
          'drill-send.webp',
          'Send a drill to Mercy Chebet: Gate putting, Wedge ladder, Fairway finder and Line in the sand, each with a Send button, and Make a new drill.',
        ),
      },
      {
        title: 'Your drills',
        line: 'Filter by area, see the one you send most, and how many players each went to.',
        picture: screen(
          'drills.webp',
          'Drills: 4 drills sent 5 times, Gate putting the most sent, filters by area, and the coach’s drills, each with how many players it went to.',
        ),
      },
    ],
  },
  {
    id: 'money',
    layout: 'bento',
    eyebrow: 'Money',
    title: 'Know who’s paid, and who hasn’t.',
    body: 'Add your M-Pesa number, Paybill or Till and players see it with a copy button. Record each payment, and ScoreCaddie keeps count of what’s in and what’s owed.',
    tiles: [
      {
        title: 'Collected and owed',
        line: 'What you billed and what came in, by M-Pesa, cash and bank, and who still owes.',
        tone: 'green',
        picture: screen(
          'money.webp',
          'Money: KES 45,700 billed so far and KES 36,100 collected, 79% of it with KES 9,600 to come, then by method M-Pesa 28.6k, cash 7.5k and bank 0, and who owes.',
        ),
      },
      {
        title: 'By session',
        line: 'How much of each session is paid, and how its players pay.',
        tone: 'orange',
        picture: card(
          'by-session.png',
          1110,
          1152,
          'Money by session: junior academy 69% of KES 11,000 paid, short game clinic 93% of KES 14,000, a private lesson and the putting lab paid in full, and ladies’ beginners at 50%.',
        ),
      },
      {
        title: 'Paste the M-Pesa message',
        line: 'The code and amount fill in from the confirmation. A code can’t be recorded twice.',
        tone: 'teal',
        picture: screen(
          'payment.png',
          'Record a payment from Mercy Chebet, who owes KES 2,000: M-Pesa picked, a box to paste the M-Pesa message, the amount and the M-Pesa code, and a Record KES 2,000 button.',
        ),
      },
      {
        title: 'How players pay',
        line: 'Upfront, after the sessions, or half to book and the rest at the end, set for each session.',
        tone: 'blue',
        picture: card(
          'pay-options.png',
          1110,
          582,
          'How players pay, set for each session: pay upfront (picked), pay after the sessions, or half to book and the rest at the end.',
        ),
      },
    ],
  },
  {
    id: 'your-page',
    layout: 'split',
    side: 'right',
    tone: 'pink',
    eyebrow: 'Your page',
    title: 'A page golfers can book.',
    body: 'Golfers looking for a coach at your club find your page, with your open sessions and a Book button. You keep it up to date from You.',
    main: screen(
      'you.webp',
      'The coach’s You screen: Amani Odhiambo, coach for 9 years at Karen, 5.0 from 3 reviews, with See your page and Edit profile, then 12 students with 6 paid up, 412 views of the page and a 5.0 rating, and Your rates: KES 3,500 for a 1-hour lesson, the junior academy at KES 2,000 a session, the short game clinic at 2,500, a private lesson at 3,500 and ladies’ beginners at 1,800.',
    ),
    points: [
      { title: 'What golfers see', line: 'Your experience and club, your next open session with its places left, your rating and your rate an hour.' },
      { title: 'Your rates', line: 'Your rate for a 1-hour lesson and the price of each session, in KES.' },
      { title: 'How it’s doing', line: 'Your students and how many are paid up, views of your page, and your reviews.' },
      { title: 'Yours to share', line: 'See your page as golfers do, edit your profile, or share a link to it.' },
    ],
  },
  {
    id: 'share',
    layout: 'spotlight',
    tone: 'teal',
    eyebrow: 'Share',
    title: 'Made for your Stories.',
    body: 'Turn a drill or a session into a story-sized picture for Instagram, WhatsApp or TikTok, with your name on it.',
    pictures: [
      screen(
        'share.webp',
        'The Share this drill sheet: a story-sized card for the Gate putting drill with its three steps and the coach’s name, for Instagram, WhatsApp or TikTok, and a Share button.',
      ),
      screen(
        'share-session.webp',
        'The Share this session sheet: a story-sized card for the short game clinic, KES 2,500 a session, full, running 4 weeks at Karen Country Club, and a Share button.',
      ),
    ],
    points: [
      { title: 'A drill', line: 'Its name, what it trains and how it works, step by step.' },
      { title: 'A session', line: 'The price, the places left, how long it runs and where.' },
      { title: 'A way to book you', line: 'Every card asks players to book you on ScoreCaddie.' },
    ],
  },
]

/** Every picture on /coaches, in page order. */
export function coachPictures(): Picture[] {
  return coachSections.flatMap(picturesOf)
}
