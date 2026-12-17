import Link from 'next/link'
import type { ReactNode } from 'react'
import type { FeatureSection as Section } from '@/content/types'
import { NOTIFY_ID } from '@/lib/notify'
import { SiteHeader } from './site-header'
import { PhotoHero } from './photo-hero'
import { PlainHero } from './plain-hero'
import { SignupForm } from './signup-form'
import { ComingSoon } from './coming-soon'
import { FeatureSection } from './feature-section'
import { Reveal } from './reveal'
import { ClosingSignup } from './closing-signup'

/**
 * A role page told feature by feature (/golfers, /coaches, /clubs): the hero with the sign-up (over a photo when the
 * page has one), one section per feature, anything after them (outro), a quiet link to another page, then the closing
 * sign-up. No table of contents: the page reads top to bottom.
 */
export function FeaturePage({
  role,
  photo,
  objectPosition,
  fade,
  title,
  lead,
  sections,
  outro,
  crossLink,
}: {
  role: 'golfers' | 'coaches' | 'clubs'
  /** No photo: a plain hero on a soft wash (/clubs, until it has a photo of its own). */
  photo?: string
  objectPosition?: string
  /** 'deep' for a bright photo, so the white hero text keeps 4.5:1. */
  fade?: 'normal' | 'deep'
  title: string
  lead: string
  sections: Section[]
  outro?: ReactNode
  crossLink: { lead: string; text: string; href: string }
}) {
  const features = sections.map((s) => <FeatureSection key={s.id} section={s} />)
  return (
    <>
      <SiteHeader overPhoto={Boolean(photo)} signupOnPage />
      <main id="main">
        {photo ? (
          <PhotoHero photo={photo} objectPosition={objectPosition} fade={fade} size="page" title={title} lead={lead}>
            <SignupForm source={`${role}-hero`} id={NOTIFY_ID} tone="onPhoto" />
            <ComingSoon className="text-white/90" />
          </PhotoHero>
        ) : (
          <PlainHero title={title} lead={lead}>
            <SignupForm source={`${role}-hero`} id={NOTIFY_ID} />
            <ComingSoon className="text-ink2" />
          </PlainHero>
        )}

        {/* The outro shares the sections' slot, so a page without one renders exactly as before (useId follows the tree). */}
        {outro ? (
          <>
            {features}
            {outro}
          </>
        ) : (
          features
        )}

        <div className="px-gutter pb-8 pt-4 text-center sm:pb-12">
          <Reveal>
            <p className="text-[19px] text-ink2 sm:text-[21px]">
              {crossLink.lead}{' '}
              <Link href={crossLink.href} className="whitespace-nowrap font-semibold text-brand-text hover:underline">
                {crossLink.text} <span aria-hidden>›</span>
              </Link>
            </p>
          </Reveal>
        </div>

        <ClosingSignup source={`${role}-closing`} />
      </main>
    </>
  )
}
