# ScoreCaddie website: design

Date: 17 December 2026 · Status: approved by Ian, 17 December 2026

## Why

ScoreCaddie (the Flutter golf app for Kenya) is about to launch on the App Store and Google Play, but there is nowhere to send people. The share cards the app makes already print `scorecaddie.app`. The site has two jobs:

1. **Explain the app well**, for both of its main roles, golfers and coaches, using real pictures of the current app.
2. **Collect email addresses before launch**, so Ian can tell people on launch day.

## Goals

- A home page that makes the point in seconds: one app for your golf in Kenya (scoring, handicap, tee times, practice, your club, coaching), coming soon to iPhone and Android, leave your email.
- A page for golfers and a page for coaches that, between them, show almost every screen of the current app, each with a short plain explanation.
- Every picture is a fresh capture of the current (redesigned) app. Each feature gets its own cut-out card wherever a card tells the story better than a whole screen.
- An email sign-up that works on every page, stores addresses safely in Supabase, and is honest about what they're for.
- Fast, readable on a phone first, accessible.

## Non-goals (for this version)

- Full pages for caddies and for clubs. They get a short mention on the home page only.
- A dark version of the site. Light only; the app's dark screens are not captured for the site.
- A blog, help centre, pricing page, accounts or sign-in on the site.
- Sending the launch emails. This version only collects addresses.
- Analytics or tracking scripts.

## Anti-goals (would make it a failure even if it works)

- **Looking like an Apple knock-off.** It borrows Apple's restraint, not its trade dress (no Apple fonts served, no apple.com blue pills, no SF Symbols).
- **Anything untrue:** invented features, numbers, ratings, testimonials, press logos or "used by X golfers". Only what the app actually does today. No official store badges until the listings exist.
- **Real people's data in a picture.** Screens are captured from the demo builds, whose people are fictional. The demo still runs on a real signed-in account, and the app's Settings screen shows that account's real email, so **Settings is never captured with the Account rows visible**. Check every capture for real names, emails and phone numbers before it is used.
- A slow, heavy page, or a sign-up that nags, pre-ticks boxes or hides what it collects.
- Golf clubs shown as letters or generic flag icons. Every club mentioned gets its real logo (the app's crests in `scorecaddie-app/assets/`).

## Approaches considered

1. **New Next.js app in `scorecaddie-portals` (chosen by Ian).** `apps/website`, next to `club-admin` and `super-admin`: same Next.js 16 / React 19 / Tailwind / Supabase setup, deployed on Vercel like them. Pages are pre-built (fast, readable by search engines); the sign-up runs on the server so no database key reaches the browser. Heavier than plain HTML, but it is the stack Ian already runs and the site will grow.
2. **Plain static site in its own repo.** Fastest and simplest, but a new repo, repeated header/footer markup on every page, and the sign-up writing to Supabase from the browser.
3. **Flutter web from the app repo.** Ruled out: slow first load, poor for search engines, feels like an app, not a site.

## Decided with Ian

- **Look: "B · Clubhouse", the app's own style.** Pale grey page (`#F2F2F7`), a full-width golf photo at the top fading into the grey, the hero text and sign-up over the photo, the phone overlapping the bottom of the photo, white rounded cards, the app's green. Concat (concatapp.com) contributes structure, not looks: one strong hero, a product picture that rises out of it, rows of feature tiles, a big closing call to action.
- **Main call to action:** "Tell me when it's live" with an email field, plus a "Coming soon to iPhone and Android" label (see the badge call below).
- **Emails are collected** and stored in Supabase, with a short privacy note. They are used only for the launch announcement and **deleted within 3 months of launch**.
- **The privacy page names Ian Love** as the person responsible for the list (the data controller under Kenya's Data Protection Act).
- **Domain:** the site is built for `scorecaddie.app`. Ian will register it before launch; until then the site runs on its Vercel preview address.
- **Screens with visible bugs get fixed in the app first**, then captured (see Pictures).
- **Pages:** a home page with one strong section each for golfers and coaches, plus a page per role that walks through almost every screen.
- **Pictures:** fresh captures of the latest app; almost every screen appears somewhere (home page or role page).
- **Build:** option 1 above.

## Site map

| Path | What it is |
|---|---|
| `/` | Home: hero and sign-up, "For golfers" section, "For coaches" section, a short "Caddies and clubs too" strip, a closing sign-up panel, footer |
| `/golfers` | Every golfer feature, chapter by chapter |
| `/coaches` | Every coach feature, chapter by chapter |
| `/privacy` | What the sign-up collects and why, how to be removed, contact |
| 404 | A friendly not-found page in the same style |

Header on every page: ScoreCaddie mark and name, links to Golfers and Coaches, and a "Get notified" button that jumps to (or focuses) the sign-up. Footer: the pages, "Coming soon to iPhone and Android", privacy, a contact email (see open questions), © ScoreCaddie.

## Page content

### Home `/`

1. **Hero** (look B): headline in the spirit of "Your golf. All in one app." with one sentence naming the main things (keep score, track your handicap, book tee times, practise, find a coach), then the sign-up and the "Coming soon to iPhone and Android" label. The phone below shows the golfer Today screen, in a device mockup (see Pictures).
2. **For golfers:** a short intro, then 6 tiles, each a cut-out card from the app with a one-line caption: handicap, live scoring, booking a tee time, stats, range practice, your club. Link: "See everything for golfers".
3. **For coaches:** the same pattern with the coach screens: next session, students and who owes, drills you send, money (M-Pesa, cash, bank), your public page, share cards. Link: "See everything for coaches".
4. **Caddies and clubs too:** one line each, no new pictures needed beyond what exists: caddies get a profile golfers can book; clubs run their tee sheet, news and events from the club dashboard.
5. **Closing panel:** large "Be first on the tee" style call to action with the sign-up again.

### Golfers `/golfers` and Coaches `/coaches`

Same layout: a smaller hero (photo fading into grey, page title, one sentence, sign-up), then chapters. Each chapter: a title, one or two plain sentences, then its pictures (whole screens and cut-out cards mixed in a grid that varies from chapter to chapter so it doesn't repeat). Each picture has a short caption. A sticky chapter list (or chip row on phones) lets people jump around.

**Golfer chapters** (design board names from the approved canvas in brackets):

1. Today and your handicap: Today, handicap record (PHandicap)
2. Play a round: Play, choose a course with club crests (PCourseSelect), course intel (PCourse), round setup (PRoundSetup), hole-by-hole scoring (PScoring), finish early (PFinishEarly), group rounds and joining by code, scanning a paper card (PScanCard)
3. Book: tee times in four steps (PBook1-4), my tee times (PTeeTimes), booking a table at the clubhouse (PTableBook)
4. Practise: range (PRange), a range session (PRangeSession), range log (PRangeLog), practice stats (PPracticeStats), drills from your coach
5. Your stats: stats (PStats, PStatsDec), round history (PRoundHistory), a round (PRound)
6. Your club: club home (PClub), feed (PClubFeed), events (PClubEvents), members (PClubMembers), member card (PMemberCard), clubhouse menu (PClubhouse), competitions (PCompetitions), leaderboard (PLeaderboard)
7. Coaching: find a pro (PPros), a pro's page (PProProfile), booking a session
8. You: You (PlayerYou), my bag (PBag), friends and friend codes (PFriends), achievements (PAchievements), edit profile and photo (PEditProfile, PProfilePhoto). Settings only with the account section cropped out.
9. Share your golf: round, stats and practice share cards

**Coach chapters:**

1. Today: next session, taking bookings, the week at a glance (CoachToday)
2. Sessions: sessions list, a session with its roll call, creating a session (CoachSessions, CoachSession, CoachSessionNew)
3. Students: students list and who owes, a student's page (CoachStudents, CoachStudent)
4. Drills: your drills, building a drill, sending it to a student (CoachDrills, CoachDrillBuilder)
5. Money: collected and owed, by method and by session, recording a payment including pasting an M-Pesa message (CoachMoney, CoachPayment)
6. Your page: the coach You page and the public page golfers see (CoachYou)
7. Share to socials: drill and session story cards

If a screen turns out not to be reachable in the demo builds, it is left out rather than faked; say which in the final report.

### Privacy `/privacy`

Plain language: Ian Love is responsible for the list; we collect the email address you give (and which kind of user you are, if you pick one) only to tell you when ScoreCaddie launches; nothing else is stored, nothing is sold or shared; the launch email has a way to unsubscribe; to be removed now, email the contact address; the whole list is deleted within 3 months of launch. Last updated date.

## The sign-up

- **Fields:** email (required), and optional chips "I'm a golfer / coach / caddie / club" (one choice, none selected by default). A hidden honeypot field for bots. No ticked boxes, no other data.
- **Where it shows:** the home hero, the closing panel, the top of each role page, and a "Get notified" button in the header.
- **Behaviour:** submits without a page reload where JavaScript is on, and also works as a plain form post without it. On success the form is replaced by a short thank-you ("You're on the list. We'll email you when it's live."). An address already on the list gets the same thank-you (don't reveal who has signed up). Clear inline errors for a malformed email or a server problem.
- **Server side:** a Next.js server action validates the email (trim, lowercase, sensible length and shape), ignores honeypot hits silently, and inserts with the service-role client from `packages/shared` (`supabase-admin.ts`). The service-role key lives only in Vercel's server environment.
- **Table** `public.launch_signups`: `id uuid primary key default gen_random_uuid()`, `email text not null` with a unique index on `lower(email)`, `role text null check (role in ('golfer','coach','caddie','club'))`, `source text` (which page/form), `created_at timestamptz default now()`. Row level security on, **no policies** (so the public anon key can neither read nor write it; only the server's service role can insert). Reading the list is done in the Supabase dashboard (or later in super-admin; not in this version).
- **Migration** goes in `scorecaddie-app/supabase/migrations/` (that is where the current migrations live; the `scorecaddie-portals/supabase/migrations` folder stopped in September). Applying it to the live Supabase project needs Ian's go-ahead at the time.

## Look and feel

Take the tokens from the app (`lib/widgets/folio/folio.dart`, `lib/screens/onboarding/ob_style.dart`), not from `packages/shared/colors.ts` (that is the older teal admin palette):

- Page `#F2F2F7`; cards `#FFFFFF`; text `#000`; secondary text `#6C6C70`; separators `rgba(60,60,67,.16)`.
- Brand green `#2E7D1F` (`#3F7D0F` where text on white needs AA); feature tone gradients from `FoTone`, 160°, light to deep: green `#7FD14A→#2E7D1F`, blue `#5AA9FF→#1F6FD1`, orange `#FFAA33→#E46F00`, violet `#B98BFF→#7440D6`, teal `#45C6DC→#178EA4`, pink `#FF6B86→#D42A48`. Use them sparingly (a chapter's accent, the closing panel), never as page backgrounds.
- Type: the system font stack (`-apple-system, system-ui, "Segoe UI", Roboto, …`), matching the app, which uses the platform font. Don't serve SF Pro files. Big, bold, slightly tight headlines; 17px body; tabular figures for numbers.
- Shapes: generous radii like the app (cards about 22px, buttons fully rounded), soft shadows only on lifted pictures.
- Photography: the app's own banner photos in `scorecaddie-app/assets/images/*.webp` (home, play, range, stats, club, coach banners). Each page and chapter uses a different one.
- Motion: pictures and cards rise and fade in gently as they scroll into view; the hero phone rises on load. All of it switched off under `prefers-reduced-motion`.
- Brand mark: the app icon / `logo_mark.png` from the app repo, not an emoji.

## Pictures

- **Capture** from the demo builds on the iOS Simulator (iPhone 17, light appearance, 9:41 status bar): `--dart-define=DEMO_MODE=true` with `DEMO_ROLE=player` and `DEMO_ROLE=coach`. Capture full resolution with `xcrun simctl io <device> screenshot` (1206 × 2622), not the panel's scaled screenshots. Never uninstall the app to reset it (it signs the demo account out); installing a new build over it is fine.
- **Fix before capture.** Before capturing, check each screen against `scorecaddie-app/design/review/player-review.md` (15 Dec) and against what it shows. Any visible bug or placeholder (for example the upside-down Stats chart axis, "FREE session" on a range session, the handicap sheet saying a cap applied when none did, placeholder course ratings like 72.0 / 113 and "SI –") is fixed in `scorecaddie-app` first, as its own `fix:` commit with tests where the app has them, then the screen is captured. If a fix turns out to be large, stop and tell Ian before doing it.
- **Keep the raw captures** in `scorecaddie-app/design/screenshots/2026-12/` (the old ones from before the redesign are out of date; leave them, don't delete them).
- **Cut-out cards:** cropped exactly to the card's edges from the full-resolution capture, keeping its rounded corners (transparent outside), saved as PNG then served via `next/image` (AVIF/WebP). Shown on the page on white or tinted tiles with a soft shadow, at the size the card really is on a phone or a little larger.
- **Whole screens:** shown as the screen itself with its own rounded corners, no drawn device frame.
- **Device mockups** (the home hero phone and at most one or two other hero moments): per Ian's standing rules, the device photo comes from Magnific (stock or generated), and the screen is modelled into it, not pasted flat (exact screen geometry, clipped to the real screen shape, shrink before warp, display response, lighting, glass, matching softness and grain; tools in `~/.claude/mockup-tools/`). No CSS-drawn phones.
- Every picture gets descriptive alt text (what the screen shows), and a visible caption.

## Technical notes

- `apps/website` in the pnpm workspace; add `dev:website` / `build:website` scripts; its own Vercel project (root `apps/website`).
- Next.js 16 App Router; check the installed version in `node_modules/next` before writing framework code (Ian's standing rule: this is not the Next.js in training data).
- Static pages (no per-request data). The sign-up is the only server code.
- Metadata per page (title, description), Open Graph image 1200 × 630 made from the hero, favicon and app icons from the app's icon, `sitemap.xml`, `robots.txt`.
- Accessibility: WCAG 2.2 AA contrast, keyboard reachable, visible focus, labelled form, alt text, text that reflows at 200% zoom.
- Responsive from 360px wide up; designed phone-first.
- Commits: conventional style, author `Ian Love <174248760+Asta39@users.noreply.github.com>`, no Claude credit lines. Nothing is pushed, deployed or applied to the live database without Ian's go-ahead.

## Builder's calls (made by Claude, check these)

- **Testing the sign-up:** built and tested against a stubbed Supabase client first. Once Ian okays applying the migration to the live project, do one real sign-up end to end with a throwaway address and delete that row straight after.
- **Spam:** no per-IP rate limit in this version (it would mean storing IPs or adding a new service). Rely on the honeypot, server-side validation, the unique email index, and Vercel's built-in bot/DDoS protection. Revisit only if junk sign-ups appear.
- **Store badges:** Apple and Google allow their official badges only once the app is listed, so until then the site shows its own plain "Coming soon to iPhone and Android" label in the site's style. At launch, swap in the official badges linking to the listings (or Apple's pre-order badge / Google Play pre-registration if Ian sets those up).
- **Release in stages:** stage 1 is the home page, sign-up, privacy page and 404; stage 2 is the golfer and coach pages. Stage 1 can go live on its own.

## Left to the builder

- Exact copy (short, plain, truthful; Kenyan context: KES, M-Pesa, real club names with crests).
- Which cut-out cards represent each chapter, and the grid layout per chapter.
- Animation details within the rules above.
- Component structure and file layout inside `apps/website`.
- The 404 page.

## Open questions for Ian

- Which email address should the footer and privacy page give as the contact?
