import clsx from 'clsx'

/** Our own plain label: official store badges only once the app is listed. */
export function ComingSoon({ className }: { className?: string }) {
  return <p className={clsx('text-[15px] font-medium', className)}>Coming soon to iPhone and Android</p>
}
