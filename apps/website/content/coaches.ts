import type { Chapter } from './types'

// TODO(Task 9): fill each chapter's shots from the captures.
export const coachChapters: Chapter[] = [
  {
    id: 'today',
    title: 'Today',
    body: 'Your next session comes first, then whether you are taking bookings, how many sessions you have this week, and the money in and owed.',
    tone: 'teal',
    layout: 'feature',
    shots: [],
  },
  {
    id: 'sessions',
    title: 'Sessions',
    body: 'All your sessions in one list. Open one to take the roll call, or set up a new one.',
    tone: 'green',
    layout: 'row',
    shots: [],
  },
  {
    id: 'students',
    title: 'Students',
    body: 'Everyone you coach and who still owes you. Open a student to see their lessons and progress.',
    tone: 'blue',
    layout: 'pair',
    shots: [],
  },
  {
    id: 'drills',
    title: 'Drills',
    body: 'Build a drill once and send it to any of your students.',
    tone: 'violet',
    layout: 'feature',
    shots: [],
  },
  {
    id: 'money',
    title: 'Money',
    body: 'What you have collected and what is owed, by method and by session. Record a payment yourself, or paste in the M-Pesa message.',
    tone: 'orange',
    layout: 'mosaic',
    shots: [],
  },
  {
    id: 'your-page',
    title: 'Your page',
    body: 'Your own page in the app, and the public page golfers see when they look you up and book.',
    tone: 'pink',
    layout: 'pair',
    shots: [],
  },
  {
    id: 'share',
    title: 'Share to socials',
    body: 'Story cards for your drills and sessions, ready for your socials.',
    tone: 'teal',
    layout: 'row',
    shots: [],
  },
]
