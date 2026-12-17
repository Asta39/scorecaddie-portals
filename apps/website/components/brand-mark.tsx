import Image from 'next/image'
import Link from 'next/link'
import clsx from 'clsx'

/**
 * The ScoreCaddie golfer mark and name, linking home.
 * compact: under 420px wide only the mark shows (the name stays for screen readers),
 * so the header fits Golfers, Coaches and "Get notified" beside it.
 */
export function BrandMark({ light = false, compact = false }: { light?: boolean; compact?: boolean }) {
  return (
    <Link href="/" className={clsx('flex items-center gap-2 font-semibold tracking-tight', light ? 'text-white' : 'text-ink')}>
      <Image src="/brand/mark.png" alt="" width={15} height={25} priority />
      <span className={clsx('text-[19px]', compact && 'max-[419px]:sr-only')}>ScoreCaddie</span>
    </Link>
  )
}
