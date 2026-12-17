import type { Chapter as ChapterData } from '@/content/types'
import { SiteHeader } from './site-header'
import { NOTIFY_ID } from '@/lib/notify'
import { PhotoHero } from './photo-hero'
import { SignupForm } from './signup-form'
import { ComingSoon } from './coming-soon'
import { ChapterNav } from './chapter-nav'
import { Chapter } from './chapter'
import { ClosingSignup } from './closing-signup'

/** The golfer and coach pages: a smaller photo hero with the sign-up, the chapters with their nav, the closing panel. */
export function RolePage({
  role,
  photo,
  objectPosition,
  fade,
  title,
  lead,
  chapters,
}: {
  role: 'golfers' | 'coaches'
  photo: string
  objectPosition?: string
  fade?: 'normal' | 'deep'
  title: string
  lead: string
  chapters: ChapterData[]
}) {
  return (
    <>
      <SiteHeader overPhoto signupOnPage />
      <main id="main">
        <PhotoHero photo={photo} objectPosition={objectPosition} fade={fade} size="page" title={title} lead={lead}>
          <SignupForm source={`${role}-hero`} id={NOTIFY_ID} tone="onPhoto" />
          <ComingSoon className="text-white/90" />
        </PhotoHero>

        <div className="mx-auto max-w-site px-5 pb-16 lg:grid lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-14 lg:pt-6">
          {/* `contents` on phones so the chip row can stick for the whole run of chapters. */}
          <div className="contents lg:block">
            <ChapterNav chapters={chapters.map(({ id, title }) => ({ id, title }))} />
          </div>
          <div>
            {chapters.map((c) => (
              <Chapter key={c.id} chapter={c} />
            ))}
          </div>
        </div>

        <ClosingSignup source={`${role}-closing`} />
      </main>
    </>
  )
}
