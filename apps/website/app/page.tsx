import { SiteHeader } from '@/components/site-header'
import { SignupForm } from '@/components/signup-form'

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="mx-auto max-w-site px-5 py-24">
        <h1 className="text-5xl font-bold tracking-tight">ScoreCaddie</h1>
        <div className="mt-8"><SignupForm source="test" id="get-notified" /></div>
      </main>
    </>
  )
}
