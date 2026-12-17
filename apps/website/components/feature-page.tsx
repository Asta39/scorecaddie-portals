import Link from 'next/link'
import type { FeatureSection as Section } from '@/content/types'
import { NOTIFY_ID } from '@/lib/notify'
import { SiteHeader } from './site-header'
import { PhotoHero } from './photo-hero'
import { SignupForm } from './signup-form'
import { ComingSoon } from './coming-soon'
import { FeatureSection } from './feature-section'
import { Reveal } from './reveal'
import { ClosingSignup } from './closing-signup'

/**
 * A role page told feature by feature (/golfers, /coaches): the photo hero with the sign-up, one section per feature,
 * a quiet link to the other role's page, then the closing sign-up. No table of contents: the page reads top to bottom.
 */
export function FeaturePage({
  role,
  photo,
  objectPosition,
  fade,
  title,
  lead,
  sections,
  crossLink,
}: {
  role: 'golfers' | 'coaches'
  photo: string
  objectPosition?: string
  /** 'deep' for a bright photo, so the white hero text keeps 4.5:1. */
  fade?: 'normal' | 'deep'
  title: string
  lead: string
  sections: Section[]
  crossLink: { lead: string; text: string; href: string }
}) {
  return (
    <>
      <SiteHeader overPhoto signupOnPage />
      <main id="main">
        <PhotoHero photo={photo} objectPosition={objectPosition} fade={fade} size="page" title={title} lead={lead}>
          <SignupForm source={`${role}-hero`} id={NOTIFY_ID} tone="onPhoto" />
          <ComingSoon className="text-white/90" />
        </PhotoHero>

        {sections.map((s) => (
          <FeatureSection key={s.id} section={s} />
        ))}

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
