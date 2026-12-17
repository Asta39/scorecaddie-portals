import Image from 'next/image'
import { Reveal } from '@/components/reveal'

/** The sky behind the card: Ian's "Blue sky" artwork, pale clouds at the top, deep blue at the bottom. */
export const todaySky = { src: '/photos/today-sky.jpg', grain: '/photos/today-sky-grain.png' }

export type TodayPhone = { src: string; width: number; height: number; alt: string }

/**
 * Two silver iPhone 17 Pros at a 3/4 angle, turned towards each other. Each file holds the top of the
 * phone only: the card's bottom edge cuts the rest, so they rise out of it.
 */
export const todayPhones: { golfer: TodayPhone; coach: TodayPhone } = {
  golfer: {
    src: '/shots/home/golfer-today.webp',
    width: 687,
    height: 1267,
    alt: "An iPhone showing a golfer's Today screen: Handicap Index 12.3, down 0.3 since the last round, a chart of the last 18 rounds, and Start round and Book tee time buttons.",
  },
  coach: {
    src: '/shots/home/coach-today.webp',
    width: 687,
    height: 1271,
    alt: "An iPhone showing a coach's Today screen: next up today at 17:30, a short game clinic at Karen Country Club, 6 of 6 booked and 1 still owes, with Open session and Share buttons.",
  },
}

/**
 * The first section after the home hero: one large sky card, the headline centred at the top and the
 * golfer's and coach's Today screens rising out of its bottom edge. Sits on the white page.
 */
export function TodayCard() {
  const { golfer, coach } = todayPhones
  return (
    <section aria-labelledby="today-card-title" className="mx-auto max-w-site px-5 py-6 sm:py-10">
      <div className="relative isolate h-[590px] overflow-hidden rounded-tile sm:h-[760px] sm:rounded-[40px] lg:h-[800px]">
        <Image
          src={todaySky.src}
          alt=""
          fill
          sizes="(min-width: 1120px) 1080px, calc(100vw - 40px)"
          className="-z-20 object-cover object-[50%_0%]"
        />
        {/* The artwork's film grain: its 256px tile at 1:1, overlay-blended at 19.5%, as in Ian's file. */}
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-repeat opacity-[0.195] mix-blend-overlay"
          style={{ backgroundImage: `url(${todaySky.grain})` }}
        />
        {/* Below 768px: on a taller, narrower crop the deep blue rises behind the lead's last lines, so a faint white
            veil keeps every line at 4.5:1 or better (measured on the sky pixels behind each line at 375 and 640). */}
        <div
          aria-hidden
          className="absolute inset-0 -z-10 md:hidden"
          style={{ backgroundImage: 'radial-gradient(ellipse 90% 320px at 50% 200px, rgba(255,255,255,0.3), rgba(255,255,255,0))' }}
        />

        <Reveal className="px-6 pt-12 text-center sm:pt-[72px]">
          <h2 id="today-card-title" className="text-balance text-[40px] font-bold leading-tight tracking-[-0.025em] text-ink sm:text-[56px]">
            Everything starts on Today.
          </h2>
          <p className="mx-auto mt-3 max-w-[620px] text-balance text-[19px] leading-snug text-ink sm:text-[21px]">
            Golfers open the app to their handicap, one tap from a round or a tee time. Coaches open it to their next
            session, who&rsquo;s booked and who still owes.
          </p>
        </Reveal>

        {/* Golfer on the left, coach on the right, tops level, turned towards each other; the card's bottom edge cuts
            both, leaving the top two thirds of each phone (Today, the main number and the first card) in view. */}
        <div className="absolute inset-x-0 bottom-0 top-[340px] sm:top-[348px] md:top-[300px] lg:top-[292px]">
          <Reveal className="flex h-full items-start justify-center">
            <Image
              src={golfer.src}
              alt={golfer.alt}
              width={golfer.width}
              height={golfer.height}
              loading="lazy"
              sizes="(min-width: 1024px) 340px, (min-width: 640px) 270px, 148px"
              className="h-auto w-[148px] drop-shadow-[0_28px_36px_rgba(8,38,92,0.30)] sm:w-[270px] lg:w-[340px]"
            />
            <Image
              src={coach.src}
              alt={coach.alt}
              width={coach.width}
              height={coach.height}
              loading="lazy"
              sizes="(min-width: 1024px) 340px, (min-width: 640px) 270px, 148px"
              className="ml-1.5 h-auto w-[148px] drop-shadow-[0_28px_36px_rgba(8,38,92,0.30)] sm:ml-6 sm:w-[270px] lg:ml-12 lg:w-[340px]"
            />
          </Reveal>
        </div>
      </div>
    </section>
  )
}
