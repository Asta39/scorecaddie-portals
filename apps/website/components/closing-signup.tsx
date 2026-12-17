import { SignupForm } from './signup-form'

/**
 * The big green "Be first on the tee" panel that ends a page, with the sign-up again.
 * id: the anchor the header's "Get notified" jumps to, on a page whose hero has no form (the home page).
 */
export function ClosingSignup({ source, id }: { source: string; id?: string }) {
  return (
    <section id={id} aria-labelledby="first" className="mx-auto max-w-site scroll-mt-20 px-5 pb-24">
      <div className="flex flex-col items-center rounded-tile bg-panel-green px-6 py-16 text-center text-white sm:py-20">
        <h2 id="first" className="text-[40px] font-bold leading-tight tracking-[-0.025em] sm:text-[56px]">Be first on the tee.</h2>
        <p className="mt-3 max-w-xl text-[19px] text-white/90">Leave your email and we&apos;ll tell you the day ScoreCaddie is in the App Store and on Google Play.</p>
        <div className="mt-8 flex w-full justify-center">
          <SignupForm source={source} tone="onPhoto" />
        </div>
      </div>
    </section>
  )
}
