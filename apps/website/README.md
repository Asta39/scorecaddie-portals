# ScoreCaddie website

The marketing site for scorecaddie.app: a home page, a page for golfers, a page for coaches, a privacy page and a 404. It also collects launch-day email addresses. Next.js 16 App Router, every page static. The only server code is the sign-up server action.

## Run it

From the repo root (`scorecaddie-portals`):

```sh
pnpm install
pnpm dev:website                   # http://localhost:3000
pnpm dev:website -- -p 3410        # or on a port of your choice
```

From `apps/website`:

```sh
pnpm test                          # all tests (tsx --test tests/*.test.ts; tsx is a pinned devDependency)
pnpm --filter website lint
pnpm build:website                 # from the repo root
```

The build runs the picture tests first (`tests/content.test.ts`, `tests/home-pictures.test.ts`). A missing picture, a width or height that doesn't match the file, or a missing alt or caption fails the build, so nothing goes live with a broken image. Keep every file in `public/shots` under 400 KB (`find public/shots -size +400k` should print nothing).

## Environment

Copy `.env.example` to `.env.local` and fill it in. In production these live in the Vercel project's settings.

| Variable | What it is |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | The Supabase project the sign-ups go to. |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server only.** Used by the sign-up server action to insert rows. Never prefix it with `NEXT_PUBLIC_`, never import it in a client component. |
| `SITE_URL` | Optional. The public address, for the sitemap and share images. Defaults to `https://scorecaddie.app`. |
| `NEXT_PUBLIC_CONTACT_EMAIL` | The contact address shown in the footer and on the privacy page. Locally, until it's set, the footer leaves it out and the privacy page says it will be published there. |

A production deploy (`VERCEL_ENV=production`) refuses to build unless `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` and `NEXT_PUBLIC_CONTACT_EMAIL` are all set; the error names the missing ones (the check is in `next.config.ts`). Local builds and preview deploys build without them; a sign-up there shows "Something went wrong. Please try again in a minute.", nothing is stored, and the server log says which variable is missing.

## The sign-up list

- **Table:** `public.launch_signups` (email, optional role, which form, when). Nothing else is stored: no IP addresses, no analytics.
- **Migration:** `scorecaddie-app/supabase/migrations/20261217000000_launch_signups.sql`. **It is not applied yet.** Applying it to the live Supabase project needs Ian's go-ahead at the time. Until then, sign-ups fail with the friendly error above.
- **Who can read it:** row level security is on with no policies, so the public (anon) key can neither read nor write it. Only the service role can. Read the list in the Supabase dashboard's table editor, or with SQL there (`select email, role, source, created_at from launch_signups order by created_at;`).
- **Deletion:** the privacy page promises the whole list is deleted within 3 months of launch. Put a date in the calendar on launch day, then `delete from launch_signups;` (or drop the table) by then.

## Pictures

Every app picture is a capture of the real app, made from the demo builds on the iOS Simulator. The tools live in the app repo, `scorecaddie-app/tool/site_shots/`:

- `shots.json`: every capture (role, name, deep link or `null` for navigating by hand) and the box of each card cut out of it.
- `capture.sh <player|coach> <simulator-udid> [name ...]`: sets the 9:41 status bar, opens each route as a `scorecaddie:///…` link (three slashes) and saves a full-resolution screenshot to `design/screenshots/2026-12/<role>-<name>.png`. Use `--here <name>` to capture whatever is on screen, and `--open <name>` to open a link first.
- `crop_cards.py <shots.json> <raw_dir> <out_dir>`: writes whole screens with rounded corners and cards snapped to their real edges. A picture over 400 KB as PNG is saved as WebP. Tests: `cd tool/site_shots && python3 -m unittest test_crop_cards`.

To refresh a picture:

1. In `scorecaddie-app`, build the demo for the role and install it over the app already on the simulator (iPhone 17):
   `export LANG=en_US.UTF-8 && flutter build ios --simulator --debug --dart-define=DEMO_MODE=true --dart-define=DEMO_ROLE=player` (or `coach`), then `xcrun simctl install <udid> build/ios/iphonesimulator/Runner.app`.
2. **Never** `simctl uninstall` the app or erase the simulator: it signs the demo account out. **Never** fill in the sign-in screen; if it appears, stop. Use the light appearance only.
3. Capture, then crop into a scratch folder and copy only the files you changed into `public/shots/<role>/`. If a card's size changed, update its width and height in `content/*.ts` (the tests will tell you).
4. Look at every new picture at 100% before using it: no real names, emails or phone numbers (Settings never with its Account rows), real club crests rather than letters, no prompts, keyboards or debug banners.

Demo data stays on the phone: bookings, toggles and payments made in a demo build are not written to Supabase. Some of it (such as a booked tee time) lives only until the app restarts, so redo it before recapturing.

## Device mockups

The hero iPhone (`public/shots/hero-iphone.webp`, a transparent cut-out) is a licensed Magnific stock photo with the Today screen modelled into it, not pasted flat, cut out with Magnific's background removal. `public/shots/hero-iphone-hand.webp` is the same screen in a hand, kept as the alternative: change `heroPhones.alone` to `heroPhones.inHand` in `app/page.tsx`. It uses the scripts in `~/.claude/mockup-tools/` (`fitquad.py` for the screen's exact corners, `screenfit.py` for resizing, warping, display response, lighting, glass and grain, `statusbar.py` for the status bar), following `~/.claude/rules/device-mockups.md`. No drawn or CSS phones, and no official App Store or Google Play badges until the listings exist. The label stays "Coming soon to iPhone and Android".
