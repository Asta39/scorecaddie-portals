'use client'

import Link from 'next/link'
import { useActionState, useId, useState } from 'react'
import clsx from 'clsx'
import { HONEYPOT } from '@/lib/honeypot'
import { launchListInsert } from '@/lib/launch-list'
import { handleSignup, type SignupState } from '@/lib/signup'

const ROLES = [
  ['golfer', 'Golfer'],
  ['coach', 'Coach'],
  ['caddie', 'Caddie'],
  ['club', 'Club'],
] as const

/** Sends the address from the browser straight to Supabase's join_launch_list (the site is static: no server). */
async function joinLaunchList(_prev: SignupState, fd: FormData): Promise<SignupState> {
  return handleSignup(fd, launchListInsert())
}

/**
 * "Tell me when it's live". Submits in place and swaps to the thank-you. Needs JavaScript:
 * a static site has no server to take a plain form post.
 * tone: 'onPhoto' for white text over a photo or gradient, 'onPage' for the grey page.
 */
export function SignupForm({ source, id, tone = 'onPage' }: { source: string; id?: string; tone?: 'onPhoto' | 'onPage' }) {
  const [state, formAction, pending] = useActionState<SignupState, FormData>(joinLaunchList, { status: 'idle' })
  const uid = useId()
  // Controlled so a mistyped address stays put after an error (React resets uncontrolled fields).
  const [email, setEmail] = useState('')
  const onPhoto = tone === 'onPhoto'
  const errorId = `${uid}-error`

  return (
    <div id={id} className="scroll-mt-24 w-full max-w-lg" aria-live="polite">
      {state.status === 'done' ? (
        <p
          className={clsx(
            'rounded-card px-5 py-4 text-[17px] font-semibold',
            onPhoto ? 'bg-white/90 text-ink' : 'bg-card text-ink',
          )}
        >
          You&apos;re on the list. We&apos;ll email you when it&apos;s live.
        </p>
      ) : (
        <form action={formAction} noValidate className="space-y-3">
          <input type="hidden" name="source" value={source} />
          {/* Honeypot: hidden from people and screen readers; bots fill it in.
              Name and label are ones autofill doesn't know, so browsers leave it empty. */}
          <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
            <label>
              Leave this empty
              <input type="text" name={HONEYPOT} tabIndex={-1} autoComplete="off" defaultValue="" />
            </label>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <label htmlFor={`${uid}-email`} className="sr-only">
              Email
            </label>
            <input
              id={`${uid}-email`}
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@email.com"
              aria-invalid={state.status === 'error' || undefined}
              aria-describedby={state.status === 'error' ? errorId : undefined}
              className="min-h-12 flex-1 rounded-full border border-sep bg-white px-5 text-[17px] text-ink placeholder:text-ink2"
            />
            <button
              type="submit"
              disabled={pending}
              className={clsx(
                'min-h-12 whitespace-nowrap rounded-full px-6 text-[17px] font-semibold disabled:opacity-70',
                onPhoto ? 'bg-white text-brand-text' : 'bg-brand text-white',
              )}
            >
              {pending ? 'Adding you…' : 'Tell me when it’s live'}
            </button>
          </div>

          {state.status === 'error' ? (
            <p id={errorId} className={clsx('text-[15px] font-medium', onPhoto ? 'text-white' : 'text-[#B3261E]')}>
              {state.message}
            </p>
          ) : null}

          <fieldset className="flex flex-wrap items-center gap-2">
            <legend className={clsx('float-left mr-1 text-[15px]', onPhoto ? 'text-white/90' : 'text-ink2')}>
              I&apos;m a
            </legend>
            {ROLES.map(([value, label]) => (
              <label key={value} className="cursor-pointer">
                <input type="radio" name="role" value={value} className="peer sr-only" />
                <span
                  className={clsx(
                    'inline-block rounded-full px-3 py-1 text-[15px] peer-checked:font-semibold peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2',
                    onPhoto
                      ? 'bg-white/20 text-white peer-checked:bg-white peer-checked:text-ink peer-focus-visible:outline-white'
                      : 'bg-card text-ink peer-checked:bg-brand peer-checked:text-white peer-focus-visible:outline-brand',
                  )}
                >
                  {label}
                </span>
              </label>
            ))}
          </fieldset>

          <p className={clsx('text-[13px]', onPhoto ? 'text-white/85' : 'text-ink2')}>
            Only for the launch email.{' '}
            <Link href="/privacy" className="underline">
              See our privacy note
            </Link>
            .
          </p>
        </form>
      )}
    </div>
  )
}
