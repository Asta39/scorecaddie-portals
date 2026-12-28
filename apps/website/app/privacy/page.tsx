import type { Metadata } from 'next'
import { SiteHeader } from '@/components/site-header'

export const metadata: Metadata = {
  title: 'Privacy',
  description: 'What the ScoreCaddie launch sign-up collects, why, and how to be removed.',
}

export default function Privacy() {
  const contact = process.env.NEXT_PUBLIC_CONTACT_EMAIL
  return (
    <>
      <SiteHeader />
      <main id="main" className="mx-auto max-w-[720px] px-5 pb-24 pt-28">
        <h1 className="text-[40px] font-bold tracking-[-0.025em] sm:text-[48px]">Privacy</h1>
        <p className="mt-2 text-ink2">Last updated 17 December 2026</p>

        <div className="mt-10 space-y-8 text-[17px] leading-relaxed">
          <section>
            <h2 className="text-[22px] font-semibold">Who looks after your details</h2>
            <p className="mt-2">Ian Love runs ScoreCaddie and is responsible for the launch email list.</p>
          </section>
          <section>
            <h2 className="text-[22px] font-semibold">What we collect</h2>
            <p className="mt-2">
              When you ask to hear about the launch, we keep the email address you give us and, if you pick one, whether
              you&apos;re a golfer, coach, caddie or club. We also note which form you used and when. That&apos;s all.
            </p>
          </section>
          <section>
            <h2 className="text-[22px] font-semibold">What we use it for</h2>
            <p className="mt-2">
              Only to tell you when ScoreCaddie is available on iPhone and Android. We don&apos;t sell it, share it or use it
              for anything else, and this site has no tracking or advertising scripts.
            </p>
          </section>
          <section>
            <h2 className="text-[22px] font-semibold">How long we keep it</h2>
            <p className="mt-2">The whole list is deleted within 3 months of launch.</p>
          </section>
          <section>
            <h2 className="text-[22px] font-semibold">Changing your mind</h2>
            <p className="mt-2">
              The launch email has a link to unsubscribe. To be removed before then, or to ask what we hold about you,{' '}
              {contact ? (
                <>
                  email <a className="text-brand-text underline" href={`mailto:${contact}`}>{contact}</a>.
                </>
              ) : (
                <>write to us at the contact address we&apos;ll publish here soon.</>
              )}
            </p>
          </section>
        </div>
      </main>
    </>
  )
}
