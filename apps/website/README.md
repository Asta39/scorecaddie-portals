# ScoreCaddie website

The marketing site for scorecaddie.app: a home page, a page for golfers, a page for coaches, a privacy page and a 404. It also collects launch-day email addresses. Next.js 16 App Router, built as a static export (`out/`) and hosted on GitHub Pages at https://asta39.github.io/scorecaddie-portals/. There is no server: the sign-up form posts from the browser to a Supabase function.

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

Copy `.env.example` to `.env.local` and fill it in. For the GitHub Pages deploy they are repository variables (Settings → Secrets and variables → Actions → Variables), read by `.github/workflows/website-pages.yml`.

| Variable | What it is |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | The Supabase project the sign-ups go to. Public: it is in the page. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | The project's anon (public) key. It can only call `join_launch_list`; it can't read or write `launch_signups`. Never use the service-role key in this site. |
| `NEXT_PUBLIC_BASE_PATH` | Optional. The sub-path the site is served under: empty locally, `/scorecaddie-portals` on Pages. `next/link` and `next/image` (through `lib/image-loader.ts`) add it; anything else (CSS `url()`, plain `<img>`/`<a>`) goes through `withBase()` in `lib/base-path.ts`. |
| `SITE_URL` | Optional. The public address, for the sitemap and share images. Defaults to `https://scorecaddie.app`. |
| `NEXT_PUBLIC_NOINDEX` | Optional. `1` makes robots.txt disallow everything and every page say `noindex, nofollow`. The Pages build sets it. |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Optional. The contact address shown in the footer and on the privacy page. Until it's set, the footer leaves it out and the privacy page says it will be published there. |

A build on GitHub Actions (`GITHUB_ACTIONS=true`) refuses to run unless `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are set; the error names the missing ones (the check is in `next.config.ts`). Local builds run without them; a sign-up there shows "Something went wrong. Please try again in a minute.", nothing is sent, and the browser console says which variable is missing.

To try the Pages build locally:

```sh
NEXT_PUBLIC_BASE_PATH=/scorecaddie-portals NEXT_PUBLIC_NOINDEX=1 SITE_URL=https://asta39.github.io/scorecaddie-portals pnpm build:website
mkdir -p /tmp/site && cp -R apps/website/out /tmp/site/scorecaddie-portals
python3 -m http.server 8000 -d /tmp/site      # http://localhost:8000/scorecaddie-portals/
```

## The sign-up list

- **Table:** `public.launch_signups` (email, optional role, which form, when). Nothing else is stored: no IP addresses, no analytics.
- **Migration:** `scorecaddie-app/supabase/migrations/20261217000000_launch_signups.sql`. Applied to the live project, with `20261218000000_join_launch_list.sql` after it. Never test the form against the live project: use a local stub.
- **How it's written:** the form posts `{p_email, p_role, p_source}` to `public.join_launch_list` (`scorecaddie-app/supabase/migrations/20261218000000_join_launch_list.sql`) with the anon key. The function checks the email again (SQLSTATE 22023 if it's bad, shown as "That email doesn't look right"), keeps a known role, trims the source to 40 characters and ignores duplicates.
- **Who can read it:** row level security is on with no policies, and the anon key has no select or insert on the table, so the public can neither read nor write it directly. Only the service role can. Read the list in the Supabase dashboard's table editor, or with SQL there (`select email, role, source, created_at from launch_signups order by created_at;`).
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

The hero iPhone (`public/shots/hero-iphone.webp`, a transparent cut-out) is a licensed Magnific stock photo with the Today screen modelled into it, not pasted flat, cut out with Magnific's background removal. It uses the scripts in `~/.claude/mockup-tools/` (`fitquad.py` for the screen's exact corners, `screenfit.py` for resizing, warping, display response, lighting, glass and grain, `statusbar.py` for the status bar), following `~/.claude/rules/device-mockups.md`. No drawn or CSS phones, and no official App Store or Google Play badges until the listings exist. The label stays "Coming soon to iPhone and Android".
