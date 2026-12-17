import type { Chapter, Shot } from './types'

/** A whole capture from the coach app (1206 × 2622). */
const screen = (name: string, alt: string, caption: string): Shot => ({
  src: `/shots/coach/${name}`,
  alt,
  caption,
  kind: 'screen',
  width: 1206,
  height: 2622,
})

/** A card cut out of a coach capture. */
const card = (name: string, width: number, height: number, alt: string, caption: string): Shot => ({
  src: `/shots/coach/cards/${name}`,
  alt,
  caption,
  kind: 'card',
  width,
  height,
})

export const coachChapters: Chapter[] = [
  {
    id: 'today',
    title: 'Today',
    body: 'Your next session comes first, then whether you are taking bookings, how many sessions you have this week, and the money in and owed.',
    tone: 'teal',
    layout: 'feature',
    shots: [
      screen(
        'today.webp',
        'The coach’s Today screen for Thursday 17 December: next up at 17:30, a short game clinic at Karen Country Club, 6 of 6 booked and 1 still owing, with Open session and Share, then Taking bookings switched on, so players can book, and the week’s numbers.',
        'Your next session comes first.',
      ),
      card(
        'week.png',
        1110,
        306,
        'The week in numbers: 5 sessions this week, 12 students with 10 new in 30 days, a 5.0 rating, and 412 views of your page.',
        'Your week at a glance.',
      ),
      card(
        'today-money.png',
        1110,
        526,
        'Money on Today: KES 36,100 collected so far, M-Pesa 28,600, cash 7,500 and bank 0, and 6 students owing KES 9,600, with a Record button.',
        'Money in and owed, by M-Pesa, cash and bank.',
      ),
    ],
  },
  {
    id: 'sessions',
    title: 'Sessions',
    body: 'All your sessions in one list. Open one to take the roll call, or set up a new one.',
    tone: 'green',
    layout: 'mosaic',
    shots: [
      screen(
        'sessions.webp',
        'Sessions: 4 running with 19 of 27 seats filled, today’s short game clinic at 17:30 full with 5 paid, totals of 12 students and KES 9.6k owed, and the running sessions listed below.',
        'All your sessions in one list.',
      ),
      screen(
        'session.webp',
        'The short game clinic, Tuesdays and Thursdays 17:30 to 18:30: today it starts at 17:30 with Start session and Share, 6 of 6 booked, 5 paid with KES 1,000 due, week 3 of 4, and the last roll below.',
        'Open a session to start it.',
      ),
      card(
        'roll.png',
        1110,
        1132,
        'The last roll call: Kevin, Brian, Tom, Joseph and Samuel ticked as here, Samuel owing KES 1,000, and Brian Mwangi not here. The heading above it is cropped out.',
        'Take the roll. Who owes shows on it.',
      ),
      screen(
        'session-new.png',
        'The New session form: a name, what you’ll cover, the type (group, 1-on-1, clinic or camp) and how many players, with a Publish session button.',
        'Set up a new session and publish it.',
      ),
    ],
  },
  {
    id: 'students',
    title: 'Students',
    body: 'Everyone you coach and who still owes you. Open a student to see their lessons and progress.',
    tone: 'blue',
    layout: 'pair',
    shots: [
      screen(
        'students.webp',
        'Students: 12 students and 6 still owing, KES 9,600 owed in all with the oldest 22 days, and each student with their session and what they owe.',
        'Everyone you coach, and who still owes.',
      ),
      screen(
        'student.webp',
        'Student Mercy Chebet: owes KES 2,000 for the junior academy since 29 November, with Record payment, Send drill, Call and WhatsApp, her game (a 26.5 index, a 101.5 average over 28 rounds, best 96) and the sessions she has booked.',
        'One student: what they owe, their game and their lessons.',
      ),
    ],
  },
  {
    id: 'drills',
    title: 'Drills',
    body: 'Build a drill once and send it to any of your students.',
    tone: 'violet',
    layout: 'row',
    shots: [
      screen(
        'drills.webp',
        'Drills: 4 drills sent 5 times, Gate putting the most sent, filters by area, and the coach’s drills, each with how many players it went to.',
        'Your drills, and who they went to.',
      ),
      screen(
        'drill-builder.png',
        'Editing the Gate putting drill: its name, what it trains, the area set to putting and the level to beginner, with Save changes.',
        'Build a drill once.',
      ),
      screen(
        'drill-steps.png',
        'The drill’s steps, 3 steps and 30 balls: set a gate 1 metre from the hole, move it back to 2 metres, then finish with 10 in a row from 1 metre, and Add a step.',
        'Break it into steps.',
      ),
      screen(
        'drill-send.webp',
        'Send a drill to Mercy Chebet: Gate putting, Wedge ladder, Fairway finder and Line in the sand, each with a Send button, and Make a new drill.',
        'Send it to any student.',
      ),
    ],
  },
  {
    id: 'money',
    title: 'Money',
    body: 'What you have collected and what is owed, by method and by session. Record a payment yourself, or paste in the M-Pesa message.',
    tone: 'orange',
    layout: 'mosaic',
    shots: [
      screen(
        'money.webp',
        'Money: KES 45,700 billed so far and KES 36,100 collected, 79% of it with KES 9,600 to come, then by method M-Pesa 28.6k, cash 7.5k and bank 0, and who owes.',
        'What you’ve collected and what’s owed.',
      ),
      card(
        'by-session.png',
        1110,
        1152,
        'Money by session: junior academy 69% of KES 11,000 paid, short game clinic 93% of KES 14,000, a private lesson and the putting lab paid in full, and ladies’ beginners at 50%.',
        'See which sessions are paid up.',
      ),
      screen(
        'payment.png',
        'Record a payment from Mercy Chebet, who owes KES 2,000: M-Pesa picked, a box to paste the M-Pesa message, the amount and the M-Pesa code, and a Record KES 2,000 button.',
        'Record a payment, or paste the M-Pesa message.',
      ),
      card(
        'pay-options.png',
        1110,
        582,
        'How players pay, set for each session: pay upfront (picked), pay after the sessions, or half to book and the rest at the end.',
        'Choose how players pay.',
      ),
    ],
  },
  {
    id: 'your-page',
    title: 'Your page',
    body: 'Your own page in the app, and the public page golfers see when they look you up and book.',
    tone: 'pink',
    layout: 'feature',
    shots: [
      screen(
        'page.webp',
        'The coach’s page as golfers see it: Amani Odhiambo, PGA Professional, 9 years at Karen CC, Call Amani, the junior academy on Saturday 19 December with a Book button at KES 2,000, a 5.0 rating, KES 3,500 an hour and 120 bookings.',
        'The page golfers see when they look you up.',
      ),
      card(
        'you-card.png',
        1110,
        489,
        'The coach’s own card on You: Amani Odhiambo, coach for 9 years at Karen, 5.0 from 3 reviews, with See your page and Edit profile.',
        'See your page, or edit it.',
      ),
    ],
  },
  {
    id: 'share',
    title: 'Share to socials',
    body: 'Story cards for your drills and sessions, ready for your socials.',
    tone: 'teal',
    layout: 'pair',
    shots: [
      screen(
        'share.webp',
        'The Share this drill sheet: a story-sized card for the Gate putting drill with its three steps and the coach’s name, for Instagram, WhatsApp or TikTok, and a Share button.',
        'A story card for a drill.',
      ),
      screen(
        'share-session.webp',
        'The Share this session sheet: a story-sized card for the short game clinic, KES 2,500 a session, full, running 4 weeks at Karen Country Club, and a Share button.',
        'A story card for a session.',
      ),
    ],
  },
]
