import type { Metadata } from 'next'
import Image from 'next/image'
import clsx from 'clsx'
import { SiteHeader } from '@/components/site-header'
import { PhotoHero } from '@/components/photo-hero'
import { ClosingSignup } from '@/components/closing-signup'
import { TodayCard } from '@/components/today-card'
import { NOTIFY_ID } from '@/lib/notify'
import { ComingSoon } from '@/components/coming-soon'
import { HomeMore, HomeSection } from '@/components/home-section'
import { heroPhone, homeSections } from '@/content/home'

const HERO_PHONE = heroPhone

export const metadata: Metadata = { title: { absolute: 'ScoreCaddie: your golf, all in one app' } }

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

        <TodayCard />

        {/* What you can do, one thing per section (content/home.ts), then the role deep dives as quiet links. */}
        {homeSections.map((section) => (
          <HomeSection key={section.id} section={section} />
        ))}
        <HomeMore />

        <ClosingSignup source="home-closing" id={NOTIFY_ID} />
      </main>
    </>
  )
}
