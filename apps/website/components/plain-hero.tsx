import type { ReactNode } from 'react'

/**
 * A hero without a photo, for a page that has none of its own yet (/clubs): dark headline and lead on a soft green
 * wash that fades to the white page before the sign-up, so the sign-up's grey text keeps 4.5:1.
 */
export function PlainHero({ title, lead, children }: { title: ReactNode; lead: string; children?: ReactNode }) {
  return (
    <section className="relative isolate overflow-hidden">
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(120%_70%_at_50%_0%,rgba(127,209,74,0.42)_0%,rgba(127,209,74,0.14)_45%,rgba(255,255,255,0)_75%)]"
      />
      <div className="flex flex-col items-center px-gutter pb-4 pt-32 text-center sm:pb-6 sm:pt-40">
        <h1 className="text-balance text-[44px] font-bold leading-[1.04] tracking-[-0.03em] sm:text-[64px]">{title}</h1>
        <p className="mt-5 max-w-2xl text-pretty text-[19px] leading-snug text-ink2-wash sm:text-[21px]">{lead}</p>
        <div className="mt-8 flex w-full flex-col items-center gap-4">{children}</div>
      </div>
    </section>
  )
}
