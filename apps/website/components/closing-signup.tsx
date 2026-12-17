import { SignupForm } from './signup-form'

/**
 * "Be first on the tee" that ends a page: the headline, a line and the sign-up, straight on the white page.
 * id: the anchor the header's "Get notified" jumps to, on a page whose hero has no form (the home page).
 */
export function ClosingSignup({ source, id }: { source: string; id?: string }) {
  return (
    <section id={id} aria-labelledby="first" className="scroll-mt-20 px-gutter pb-24 pt-8 sm:pb-32 sm:pt-12">
      <div className="flex flex-col items-center text-center">
        <h2 id="first" className="text-[40px] font-bold leading-tight tracking-[-0.025em] sm:text-[56px]">Be first on the tee.</h2>
        <p className="mt-3 max-w-xl text-[19px] text-ink2">Leave your email and we&apos;ll tell you the day ScoreCaddie is in the App Store and on Google Play.</p>
        <div className="mt-8 flex w-full justify-center">
          <SignupForm source={source} />
        </div>
      </div>
    </section>
  )
}
