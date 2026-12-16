import { SiteHeader } from '@/components/site-header'

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="mx-auto max-w-site px-5 py-24">
        <h1 className="text-5xl font-bold tracking-tight">ScoreCaddie</h1>
        <div id="get-notified" className="h-[120vh]" />
      </main>
    </>
  )
}
