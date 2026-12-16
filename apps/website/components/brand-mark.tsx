import Image from 'next/image'
import Link from 'next/link'
import clsx from 'clsx'

/** The ScoreCaddie golfer mark and name, linking home. */
export function BrandMark({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className={clsx('flex items-center gap-2 font-semibold tracking-tight', light ? 'text-white' : 'text-ink')}>
      <Image src="/brand/mark.png" alt="" width={15} height={25} priority />
      <span className="text-[19px]">ScoreCaddie</span>
    </Link>
  )
}
