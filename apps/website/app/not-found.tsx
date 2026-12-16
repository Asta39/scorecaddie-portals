import type { Metadata } from 'next'
import Link from 'next/link'
import { SiteHeader } from '@/components/site-header'

export const metadata: Metadata = { title: 'Page not found' }

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="mx-auto flex min-h-[70vh] max-w-site flex-col justify-center px-5 pt-14">
        <p className="text-[15px] font-semibold text-brand-text">404</p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">This hole isn&apos;t on the course.</h1>
        <p className="mt-4 max-w-xl text-ink2">The page you were looking for doesn&apos;t exist. Try one of these instead.</p>
        <ul className="mt-8 flex flex-wrap gap-3">
          <li><Link className="inline-block rounded-full bg-brand px-5 py-2.5 font-semibold text-white" href="/">Home</Link></li>
          <li><Link className="inline-block rounded-full bg-card px-5 py-2.5 font-semibold" href="/golfers">For golfers</Link></li>
          <li><Link className="inline-block rounded-full bg-card px-5 py-2.5 font-semibold" href="/coaches">For coaches</Link></li>
        </ul>
      </main>
    </>
  )
}
