import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import clsx from 'clsx'
import { SiteHeader } from '@/components/site-header'
import { PhotoHero } from '@/components/photo-hero'
import { ClosingSignup } from '@/components/closing-signup'
import { NOTIFY_ID } from '@/lib/notify'
import { ComingSoon } from '@/components/coming-soon'
import { FeatureTile, type Tile } from '@/components/feature-tile'
import { Reveal } from '@/components/reveal'
import { coachTiles, golferTiles, heroPhones } from '@/content/home'

/** The hero's iPhone: `alone`, or `inHand` for the same screen in a hand (Ian's pick). */
const HERO_PHONE = heroPhones.alone

export const metadata: Metadata = { title: { absolute: 'ScoreCaddie: your golf, all in one app' } }

function RoleSection({ id, title, lead, tiles, href, linkText }: { id: string; title: string; lead: string; tiles: Tile[]; href: string; linkText: string }) {
  return (
    <section aria-labelledby={id} className="mx-auto max-w-site px-5 py-16 sm:py-24">
      <Reveal>
        <h2 id={id} className="text-[40px] font-bold leading-tight tracking-[-0.025em] sm:text-[56px]">{title}</h2>
        <p className="mt-3 max-w-2xl text-[19px] text-ink2 sm:text-[21px]">{lead}</p>
      </Reveal>
      {tiles.length ? (
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {tiles.map((t) => (
            <Reveal key={t.title}>
              <FeatureTile tile={t} />
            </Reveal>
          ))}
        </div>
      ) : null}
      <p className="mt-8">
        <Link href={href} className="text-[19px] font-semibold text-brand-text hover:underline">
          {linkText} <span aria-hidden>›</span>
        </Link>
      </p>
    </section>
  )
}

export default function Home() {
  return (
    <>
      <SiteHeader overPhoto signupOnPage />
      <main id="main">
        <PhotoHero
          photo="/photos/home-hero.jpg"
          size="home"
          title={<>Your golf.<br />All in one app.</>}
          lead="Keep score, track your handicap, book tee times, practise and find a coach. Built for golf in Kenya."
          figure={
            /* The hero's subject: eager and high priority. The photo behind keeps its preload: by area it is still the LCP. */
            <Image
              src={HERO_PHONE.src}
              alt={HERO_PHONE.alt}
              width={HERO_PHONE.width}
              height={HERO_PHONE.height}
              loading="eager"
              fetchPriority="high"
              sizes={HERO_PHONE.sizes}
              className={clsx('h-auto drop-shadow-[0_24px_30px_rgba(0,0,0,0.2)]', HERO_PHONE.widthClass)}
            />
          }
        >
          {/* Solid white: it sits over the bright flag at 1280, where 90% white is 4.2:1. */}
          <ComingSoon className="text-white" />
        </PhotoHero>

        <RoleSection
          id="for-golfers"
          title="For golfers."
          lead="Everything between the first tee and the nineteenth hole: your score, your handicap, your club and your practice."
          tiles={golferTiles}
          href="/golfers"
          linkText="See everything for golfers"
        />

        <RoleSection
          id="for-coaches"
          title="For coaches."
          lead="Run your coaching from your phone: sessions, students, drills and the money, all in one place."
          tiles={coachTiles}
          href="/coaches"
          linkText="See everything for coaches"
        />

        <section aria-labelledby="too" className="mx-auto max-w-site px-5 pb-16 sm:pb-24">
          <Reveal>
            <h2 id="too" className="text-[28px] font-bold tracking-tight sm:text-[34px]">Caddies and clubs too.</h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div className="rounded-card bg-card p-6">
                <h3 className="text-[19px] font-semibold">Caddies</h3>
                <p className="mt-1 text-ink2">A profile golfers can find and book.</p>
              </div>
              <div className="rounded-card bg-card p-6">
                <h3 className="text-[19px] font-semibold">Clubs</h3>
                <p className="mt-1 text-ink2">Run the tee sheet, news and events from the ScoreCaddie club dashboard.</p>
              </div>
            </div>
          </Reveal>
        </section>

        <ClosingSignup source="home-closing" id={NOTIFY_ID} />
      </main>
    </>
  )
}
