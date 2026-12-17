import Link from 'next/link'
import { BrandMark } from './brand-mark'
import { ComingSoon } from './coming-soon'

export function SiteFooter() {
  const contact = process.env.NEXT_PUBLIC_CONTACT_EMAIL
  return (
    <footer className="border-t border-sep">
      <div className="mx-auto grid max-w-site gap-6 px-5 py-12 text-[15px] text-ink2 sm:grid-cols-[1fr_auto]">
        <div className="space-y-2">
          <BrandMark />
          <ComingSoon />
          {contact ? (
            <p>
              Questions? <a className="text-brand-text underline" href={`mailto:${contact}`}>{contact}</a>
            </p>
          ) : null}
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 sm:justify-end">
          <Link href="/golfers">Golfers</Link>
          <Link href="/coaches">Coaches</Link>
          <Link href="/privacy">Privacy</Link>
        </nav>
        <div className="space-y-1 text-[13px] sm:col-span-2">
          <p>Pictures show the app with made-up players, coaches and scores.</p>
          <p>© 2026 ScoreCaddie</p>
        </div>
      </div>
    </footer>
  )
}
