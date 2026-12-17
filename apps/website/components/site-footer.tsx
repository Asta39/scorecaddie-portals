import Image from 'next/image'
import Link from 'next/link'
import { homeSections } from '@/content/home'
import { withBase } from '@/lib/base-path'
import { NOTIFY_ID } from '@/lib/notify'
import { ComingSoon } from './coming-soon'

const linkClass = 'text-white transition-opacity hover:opacity-80'
const headingClass = 'text-[13px] font-semibold text-white'

/**
 * The footer, after concat's: one big rounded sky card (the Today card's sky and grain)
 * holding the brand and link columns, a hairline, the small print, and a huge faint
 * wordmark running off the bottom edge.
 */
export function SiteFooter() {
  const contact = process.env.NEXT_PUBLIC_CONTACT_EMAIL
  return (
    <footer className="px-gutter pb-gutter pt-4">
      <div className="relative isolate overflow-hidden rounded-tile text-white [container-type:inline-size] sm:rounded-[40px]">
        <Image
          src="/photos/today-sky.jpg"
          alt=""
          fill
          sizes="100vw"
          className="-z-30 object-cover object-[50%_100%]"
        />
        {/* Deepens the sky so white text keeps AA over its paler patches. */}
        <div aria-hidden className="absolute inset-0 -z-20 bg-[linear-gradient(180deg,rgba(10,48,128,0.75),rgba(10,48,128,0.55))]" />
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-repeat opacity-[0.195] mix-blend-overlay"
          style={{ backgroundImage: `url(${withBase('/photos/today-sky-grain.png')})` }}
        />

        <div className="px-7 pt-12 sm:px-12 sm:pt-16">
          <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-[1.5fr_1fr_1fr]">
            <div className="col-span-2 max-w-xs space-y-3 lg:col-span-1">
              <Link href="/" className="flex items-center gap-2 text-[19px] font-semibold tracking-tight text-white">
                <Image src="/brand/mark.png" alt="" width={15} height={25} className="brightness-0 invert" />
                ScoreCaddie
              </Link>
              <p className="text-[15px] leading-snug text-white">
                Your score, handicap, tee times, practice and coaching, in one golf app.
              </p>
              <ComingSoon className="text-white" />
              {contact ? (
                <p className="text-[15px] text-white">
                  Questions?{' '}
                  <a className="font-medium text-white underline underline-offset-2" href={`mailto:${contact}`}>
                    {contact}
                  </a>
                </p>
              ) : null}
            </div>

            <nav aria-labelledby="footer-app">
              <h2 id="footer-app" className={headingClass}>The app</h2>
              <ul className="mt-4 space-y-2.5 text-[15px]">
                {homeSections.map((s) => (
                  <li key={s.id}>
                    <Link className={linkClass} href={`/#${s.id}`}>{s.eyebrow}</Link>
                  </li>
                ))}
              </ul>
            </nav>

            <nav aria-labelledby="footer-explore">
              <h2 id="footer-explore" className={headingClass}>Explore</h2>
              <ul className="mt-4 space-y-2.5 text-[15px]">
                <li><Link className={linkClass} href="/golfers">For golfers</Link></li>
                <li><Link className={linkClass} href="/coaches">For coaches</Link></li>
                <li><Link className={linkClass} href="/clubs">For club members</Link></li>
                <li><Link className={linkClass} href={`/#${NOTIFY_ID}`}>Get notified</Link></li>
                <li><Link className={linkClass} href="/privacy">Privacy</Link></li>
              </ul>
            </nav>
          </div>

          <div className="mt-12 flex flex-col gap-2 border-t border-white/25 pt-6 text-[13px] text-white/90 sm:flex-row sm:items-center sm:justify-between">
            <p>© 2026 ScoreCaddie</p>
            <p>Pictures show the app with made-up players, coaches and scores.</p>
          </div>
        </div>

        {/* Fills the card's width (container units) and runs off its bottom edge. */}
        <p
          data-wordmark
          aria-hidden="true"
          className="pointer-events-none mt-8 select-none whitespace-nowrap text-center text-[17cqw] font-bold leading-[0.8] tracking-[-0.06em] text-white/[0.2] [margin-bottom:-0.14em]"
        >
          ScoreCaddie
        </p>
      </div>
    </footer>
  )
}
