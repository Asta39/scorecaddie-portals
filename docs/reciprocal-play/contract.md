# Reciprocal play — shared contract (app + portals)

Source plan: https://claude.ai/artifact/CT1dU9ECoPmLePrpYDpx1a ("Reciprocal play: plan for the portals and app").
This file fixes the names both repos build against. The app repo owns the SQL
(`scorecaddie-app/supabase/migrations`); the portals code calls it. If you must
change a name or shape, change it here too and say so in your report.

Verify before relying on it: user ids are `text` matching `public."User".id` and
compared with `auth.uid()::text` (check `20261023000000_policies_use_auth_uid.sql`);
club ids are `clubs.id` uuid. `player_club_memberships.club_id` is `text` holding
`clubs.id` as text in practice, so compare `club_id = <uuid>::text`.

## Defaults for the plan's open questions (until Ian decides)

- The reciprocal fee excludes the caddie; `Course.caddie_fee` is charged on top at the shop.
- One pass = one round on one day. A visit is one checked-in pass. No-shows and cancellations don't count.
- `guests_allowed` only controls whether a reciprocal visitor may add guests to the booking; guests pay visitor rates at the shop.
- No plan gating: every club can use reciprocal play.
- Payment stays "at the shop" (phase 5, in-app payment, is out of scope).

## Tables (migration `20261219000000_reciprocal_play.sql`)

`reciprocal_agreements`
- `id uuid pk`, `club_a uuid → clubs`, `club_b uuid → clubs`, `check (club_a < club_b)`, `unique (club_a, club_b)`
- `status text` in `proposed | active | paused | ended`, default `proposed`
- `proposed_by_club uuid → clubs`, `proposed_by text`, `accepted_by text`, `accepted_at timestamptz`
- `starts_on date`, `ends_on date` (nullable), `distance_km numeric` (nullable), `created_at`, `updated_at`

`reciprocal_terms` — one row per direction; `host_club_id` is the club being visited
- `id uuid pk`, `agreement_id uuid → reciprocal_agreements on delete cascade`, `host_club_id uuid → clubs`, `unique (agreement_id, host_club_id)`
- `fee_kes_18 int not null default 0`, `fee_kes_9 int` (null = 9 holes not offered)
- `visits_per_period int` (null = no cap), `period text` in `month | year`, default `month`
- `eligible_types text[]` default `{full}` (values of `player_club_memberships.membership_type`)
- `blocked_weekdays smallint[]` default `{}` (ISO: 1 = Monday … 7 = Sunday)
- `certificate_required text` in `never | weekends | always`, default `never`
- `guests_allowed bool` default false, `advance_days int` default 14
- `home_approval text` in `auto | manual`, default `auto` — set by the HOME club (the club that is not `host_club_id`)
- `updated_at`

`reciprocal_offplatform_partners` — partners not on ScoreCaddie, listed only
- `id uuid pk`, `club_id uuid → clubs`, `name text`, `location text`, `notes text`, `created_at`

`reciprocal_passes`
- `id uuid pk`, `token text unique` (32+ random url-safe chars), `code text unique` (6 chars from `ABCDEFGHJKLMNPQRSTUVWXYZ23456789`)
- `player_id text`, `home_club_id uuid`, `host_club_id uuid`, `terms_id uuid → reciprocal_terms`
- `booking_id uuid → casual_tee_time_bookings` (nullable), `play_date date`, `holes smallint` in `9 | 18`, `fee_kes int`
- `status text` in `requested | approved | declined | used | expired | revoked`
- `decided_by text`, `decided_at timestamptz`, `handicap_index numeric`, `handicap_as_of timestamptz`, `created_at`
- QR payload: `scorecaddie://pass/<token>`. The code is the typed fallback.

`reciprocal_visits`
- `id uuid pk`, `pass_id uuid unique → reciprocal_passes`, `player_id text`, `home_club_id uuid`, `host_club_id uuid`
- `played_on date`, `checked_in_by text`, `rate_kes int`, `payment text` default `at_shop`, `payment_reference text`, `created_at`

`casual_tee_time_bookings` new nullable columns: `rate_type text` in `member | reciprocal | visitor | guest`, `fee_kes int`, `pass_id uuid → reciprocal_passes`.

RLS: on for all new tables. Players read their own passes and visits. Club admins read agreements, terms, passes and visits where their club is a party. Any signed-in user reads `active` agreements and their terms (the app's partner lists). No direct insert/update/delete policies: every write goes through the functions below.

## Helpers

- `reciprocal_km_between(lat1, lon1, lat2, lon2) returns numeric` — Haversine, km.
- `reciprocal_admin_club() returns uuid` — the caller's `club_admins.club_id` where `is_active`, else null. (Reuse an existing helper if one already does this.)
- `reciprocal_good_standing(p_player text, p_club uuid) returns bool` — membership `status = 'active'` and (`renewal_date` is null or `>= current_date`).

## Functions (all `security definer`, `set search_path = public`)

Player (app):
- `reciprocal_partners(p_club uuid default null) returns jsonb` — active partners of `p_club` (default: caller's home club): `[{club_id, name, location, logo_url, course_id, terms_as_visitor: {...terms}, distance_km}]`, plus off-platform partners with `on_platform: false`.
- `reciprocal_eligibility(p_host_club uuid, p_date date, p_holes int default 18) returns jsonb` —
  `{eligible, reason, fee_kes, visits_used, visits_cap, period, certificate_required, guests_allowed, home_club_id, home_club_name, terms_id}`.
  `reason` when not eligible: `no_agreement | not_member | not_good_standing | type_not_eligible | cap_reached | blocked_day | too_far_ahead | holes_not_offered`.
- `request_reciprocal_pass(p_host_club uuid, p_date date, p_holes int default 18, p_booking_id uuid default null) returns reciprocal_passes` — re-runs eligibility (raises with the reason code if not eligible), snapshots `"User"."handicapIndex"`, sets the booking's `rate_type = 'reciprocal'`, `fee_kes`, `pass_id`. `home_approval = auto` → `approved`; `manual` → `requested` plus an `admin_notifications` row for the home club.
- `my_reciprocal_passes() returns setof reciprocal_passes` (or a jsonb list with host club name/logo).

Home club admin (portal):
- `decide_reciprocal_pass(p_pass uuid, p_approve bool) returns reciprocal_passes` — caller must be the home club's admin; status `requested` only. Notifies the player.
- `set_reciprocal_home_approval(p_terms uuid, p_mode text) returns reciprocal_terms` — caller must be the non-host club's admin.

Host club admin (portal):
- `propose_reciprocal_agreement(p_partner uuid) returns reciprocal_agreements` — creates `proposed` with `distance_km` from each club's `Course` coordinates (via `clubs.course_id`), plus default terms rows for both directions. Notifies the partner's admins.
- `respond_reciprocal_agreement(p_agreement uuid, p_accept bool)` — partner side only; accept → `active`, `starts_on = current_date`; decline → `ended`.
- `set_reciprocal_agreement_status(p_agreement uuid, p_status text)` — either party; `paused | active | ended` (active only from paused).
- `upsert_reciprocal_terms(p_agreement uuid, p_terms jsonb) returns reciprocal_terms` — the caller's club is the host; every field except `home_approval`.
- `preview_reciprocal_pass(p_token_or_code text) returns jsonb` — host admin only; read-only: `{pass_id, player_name, player_photo_url, home_club_name, good_standing, membership_type, handicap_index, handicap_as_of, play_date, holes, fee_kes, visits_used, visits_cap, status, problem}` where `problem` is null or `wrong_club | wrong_date | not_approved | already_used | expired | revoked | not_good_standing`.
- `check_in_reciprocal(p_pass uuid) returns reciprocal_visits` — re-checks everything, writes the visit, sets the pass `used`.
- `reciprocal_report(p_from date, p_to date) returns jsonb` — per partner: `{partner_club_id, partner_name, visits_in, visits_out, fees_in_kes, balance}` for the caller's club.

Job:
- `expire_reciprocal_passes()` — approved/requested passes with `play_date < current_date` → `expired`; agreements past `ends_on` → `ended`. Scheduled with `pg_cron` daily (follow the pattern in the portals' `20260722020000` cron migration).

## Separate migration, NOT verified against production

`20261219000100_memberships_reference_clubs.sql` — repoint `player_club_memberships.club_id` to `clubs(id)`. Several tables were created outside the migrations, so this file must start with a comment saying it is unverified and must be checked against the live schema before it is applied.

## Demo data (same story in both demo modes)

Home club of the demo player and the demo admin: **Karen Country Club**.
- Sigona Golf Club ↔ Karen: active. Sigona hosts Karen members at KSh 1,500 (18) / KSh 900 (9), 2 visits a month, full members, Wednesdays blocked, certificate on weekends, auto approval.
- Muthaiga Golf Club ↔ Karen: active. KSh 2,500 (18), 2 a month, no 9-hole rate, manual approval by Karen.
- Limuru Country Club → Karen: proposed by Limuru, waiting for Karen.
- Off-platform: Arusha Gymkhana (Tanzania).
- One pending pass request from a Karen member to Muthaiga; a month of visits both ways with Sigona.
