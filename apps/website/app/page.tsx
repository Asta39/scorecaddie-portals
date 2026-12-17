import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { SiteHeader } from '@/components/site-header'
import { PhotoHero } from '@/components/photo-hero'
import { SignupForm } from '@/components/signup-form'
import { ComingSoon } from '@/components/coming-soon'
import { FeatureTile, type Tile } from '@/components/feature-tile'
import { Reveal } from '@/components/reveal'
import { coachTiles, golferTiles } from '@/content/home'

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
      <SiteHeader overPhoto />
      <main id="main">
        <PhotoHero
          photo="/photos/home-hero.jpg"
          size="home"
          title={<>Your golf.<br />All in one app.</>}
          lead="Keep score, track your handicap, book tee times, practise and find a coach. Built for golf in Kenya."
        >
          <SignupForm source="home-hero" id="get-notified" tone="onPhoto" />
          <ComingSoon className="text-white/90" />
        </PhotoHero>

        {/* A hand holding an iPhone on the Today screen, rising out of the photo's faded edge. */}
        <div className="relative z-10 -mt-32 flex justify-center px-5 sm:-mt-40">
          <Image
            src="/shots/hero-phone.webp"
            alt="A hand holding an iPhone over a weathered wooden table outdoors, showing ScoreCaddie's Today screen: Handicap Index 12.3, down 0.3 since the last round, low 12.3, with a chart of the last 18 rounds falling to it."
            width={1040}
            height={1300}
            loading="eager"
            sizes="(min-width: 640px) 380px, 300px"
            className="h-auto w-[300px] rounded-tile shadow-[0_24px_60px_rgba(0,0,0,0.22)] sm:w-[380px]"
          />
        </div>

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

        <section aria-labelledby="first" className="mx-auto max-w-site px-5 pb-24">
          <div className="flex flex-col items-center rounded-tile bg-panel-green px-6 py-16 text-center text-white sm:py-20">
            <h2 id="first" className="text-[40px] font-bold leading-tight tracking-[-0.025em] sm:text-[56px]">Be first on the tee.</h2>
            <p className="mt-3 max-w-xl text-[19px] text-white/90">Leave your email and we&apos;ll tell you the day ScoreCaddie is in the App Store and on Google Play.</p>
            <div className="mt-8 flex w-full justify-center">
              <SignupForm source="home-closing" tone="onPhoto" />
            </div>
          </div>
        </section>
      </main>
    </>
  )
}
