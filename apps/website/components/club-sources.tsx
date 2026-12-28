import { clubSources } from '@/content/clubs'
import { Reveal } from './reveal'

/**
 * The end of /clubs, in plain words: everything on your club's page comes from the club office's dashboard,
 * part by part. The app loads it fresh each time the page opens, and pull-to-refresh fetches it again
 * (scorecaddie-app lib/screens/social/club_community_screen.dart, lib/screens/restaurant/restaurant_screen.dart).
 */
export function ClubSources() {
  return (
    <section aria-labelledby="where-it-comes-from" className="px-gutter py-16 sm:py-24 lg:py-28">
      <div className="rounded-tile bg-wash-green px-5 py-14 sm:rounded-[40px] sm:px-12 sm:py-20">
        <Reveal>
          <div className="text-center">
            <p className="text-[17px] font-semibold text-brand-text-wash sm:text-[19px]">Your club’s page</p>
            <h2
              id="where-it-comes-from"
              className="mt-2 scroll-mt-24 text-balance text-[40px] font-bold leading-[1.08] tracking-[-0.025em] sm:text-[56px]"
            >
              Where it comes from.
            </h2>
            <p className="mx-auto mt-4 max-w-[640px] text-pretty text-[19px] leading-snug text-ink2-wash sm:text-[21px]">
              Everything on your club’s page comes from your club’s office, through its ScoreCaddie dashboard. What the
              office saves is there the next time the page loads, or pull down to refresh it.
            </p>
          </div>
        </Reveal>
        <Reveal className="mt-12">
          <ul className="mx-auto grid max-w-[960px] gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {clubSources.map(({ app, dashboard }) => (
              <li key={app} className="rounded-[18px] bg-white px-5 py-4">
                <h3 className="text-[19px] font-semibold leading-tight tracking-[-0.01em]">{app}</h3>
                <p className="mt-1 text-[15px] text-ink2">
                  From <span className="font-medium text-ink">{dashboard}</span> in the dashboard
                </p>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  )
}
