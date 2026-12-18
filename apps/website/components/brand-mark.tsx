import Image from 'next/image'
import Link from 'next/link'
import clsx from 'clsx'

/**
 * The ScoreCaddie golfer mark and name, linking home.
 * compact: under 420px wide only the mark shows (under 520px for the header pill's small size; the name stays for
 * screen readers), so the header fits Golfers, Coaches, Clubs and "Get notified" beside it. size small: the pill's 16px name.
 */
export function BrandMark({ light = false, compact = false, size = 'regular' }: { light?: boolean; compact?: boolean; size?: 'regular' | 'small' }) {
  return (
    <Link href="/" className={clsx('flex items-center gap-2 font-semibold tracking-tight', light ? 'text-white' : 'text-ink')}>
      <Image src="/brand/mark.png" alt="" width={15} height={25} priority />
      <span className={clsx(size === 'small' ? 'text-[16px]' : 'text-[19px]', compact && (size === 'small' ? 'max-[519px]:sr-only' : 'max-[419px]:sr-only'))}>ScoreCaddie</span>
    </Link>
  )
}
