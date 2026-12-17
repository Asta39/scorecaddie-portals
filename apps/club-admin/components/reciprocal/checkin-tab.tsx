'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Camera, CameraOff, CircleAlert, CircleCheck, QrCode, ScanLine } from 'lucide-react'
import { createClient } from '@/lib/supabase-client'
import { toast } from '@/components/mascot-toast'
import { getDemoMode } from '@/lib/demo/mode'
import { DEMO_PASS_CODES } from '@/lib/demo/reciprocal'
import {
  MEMBERSHIP_TYPE_LABEL, PROBLEM_TITLE, formatDay, formatKes, parsePassInput, problemMessage, todayYmd,
  type PassPreview, type PassProblem, type Visit,
} from '@/lib/reciprocal'
import { rpcErrorText, type ReciprocalData } from './data'
import { Fact, Initials, SectionTitle } from './ui'

/** The bits of the Shape Detection API used here; not in TypeScript's DOM types yet. */
type Detector = { detect: (source: HTMLVideoElement) => Promise<{ rawValue: string }[]> }
type DetectorCtor = {
  new (opts: { formats: string[] }): Detector
  getSupportedFormats?: () => Promise<string[]>
}
const detectorCtor = (): DetectorCtor | null =>
  typeof window !== 'undefined' && 'BarcodeDetector' in window ? (window as unknown as { BarcodeDetector: DetectorCtor }).BarcodeDetector : null

type Lookup =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'not_found'; input: string }
  | { status: 'found'; preview: PassPreview }
  | { status: 'checked_in'; preview: PassPreview }

const DEMO = process.env.NODE_ENV !== 'production' && getDemoMode()

export function CheckInTab({ data }: { data: ReciprocalData }) {
  const [code, setCode] = useState('')
  const [lookup, setLookup] = useState<Lookup>({ status: 'idle' })
  const [checkingIn, setCheckingIn] = useState(false)
  const [visitors, setVisitors] = useState<(Visit & { name: string; club: string })[]>([])
  const codeRef = useRef<HTMLInputElement>(null)
  const lastInput = useRef('')

  const loadVisitors = useCallback(async () => {
    const supabase = createClient()
    const { data: rows } = await supabase
      .from('reciprocal_visits')
      .select('*')
      .eq('host_club_id', data.clubId)
      .eq('played_on', todayYmd())
      .order('created_at', { ascending: false })
    const list = (rows ?? []) as Visit[]
    const ids = [...new Set(list.map(v => v.player_id))]
    const clubIds = [...new Set(list.map(v => v.home_club_id))]
    const [users, clubs] = await Promise.all([
      ids.length ? supabase.from('User').select('id, name').in('id', ids) : Promise.resolve({ data: [] }),
      clubIds.length ? supabase.from('clubs').select('id, name').in('id', clubIds) : Promise.resolve({ data: [] }),
    ])
    const nameOf = new Map(((users.data ?? []) as { id: string; name: string }[]).map(u => [u.id, u.name]))
    const clubOf = new Map(((clubs.data ?? []) as { id: string; name: string }[]).map(c => [c.id, c.name]))
    setVisitors(list.map(v => ({ ...v, name: nameOf.get(v.player_id) ?? 'Visitor', club: clubOf.get(v.home_club_id) ?? '' })))
  }, [data.clubId])

  useEffect(() => {
    loadVisitors()
  }, [loadVisitors])

  const look = useCallback(async (raw: string) => {
    lastInput.current = raw
    const key = parsePassInput(raw)
    if (!key) {
      setLookup({ status: 'not_found', input: raw })
      return
    }
    setLookup({ status: 'loading' })
    const { data: preview, error } = await createClient().rpc('preview_reciprocal_pass', { p_token_or_code: key })
    if (error || !preview) {
      setLookup({ status: 'not_found', input: raw })
      return
    }
    setLookup({ status: 'found', preview: preview as PassPreview })
  }, [])

  const checkIn = async (preview: PassPreview) => {
    setCheckingIn(true)
    const { error } = await createClient().rpc('check_in_reciprocal', { p_pass: preview.pass_id })
    setCheckingIn(false)
    if (error) {
      toast.error('Couldn’t check them in.', PROBLEM_TITLE[error.message as PassProblem] ?? rpcErrorText(error))
      await look(lastInput.current)
      return
    }
    setLookup({ status: 'checked_in', preview })
    toast.success(`${preview.player_name ?? 'The visitor'} is checked in.`, `Collect ${formatKes(preview.fee_kes)} at the shop.`)
    loadVisitors()
  }

  const reset = () => {
    setCode('')
    setLookup({ status: 'idle' })
    setTimeout(() => codeRef.current?.focus(), 0)
  }

  return (
    <div className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] items-start">
        <div className="space-y-4">
          <Scanner onRead={value => { setCode(''); look(value) }} />
          <form
            className="card p-5"
            onSubmit={e => {
              e.preventDefault()
              look(code)
            }}
          >
            <label htmlFor="pass-code" className="block text-sm font-medium text-foreground mb-1">Or type the code under the QR</label>
            <div className="flex gap-2">
              <input
                id="pass-code"
                ref={codeRef}
                className="input font-mono text-lg tracking-[0.3em] uppercase"
                maxLength={7}
                autoComplete="off"
                spellCheck={false}
                placeholder="ABC123"
                value={code}
                onChange={e => setCode(e.target.value.toUpperCase())}
              />
              <button type="submit" className="btn-primary" disabled={code.replace(/[\s-]/g, '').length < 6}>Look up</button>
            </div>
            {DEMO && (
              <p className="text-xs text-muted-foreground mt-3">
                Demo codes:{' '}
                {DEMO_PASS_CODES.map(({ code: c, note }, i) => (
                  <span key={c}>
                    {i > 0 && ', '}
                    <button type="button" className="font-mono underline underline-offset-2" onClick={() => { setCode(c); look(c) }}>{c}</button> ({note})
                  </span>
                ))}
              </p>
            )}
          </form>
        </div>

        <PreviewPanel lookup={lookup} checkingIn={checkingIn} onCheckIn={checkIn} onNext={reset} />
      </div>

      <section>
        <SectionTitle count={visitors.length}>Reciprocal visitors today</SectionTitle>
        <div className="card">
          {visitors.length === 0 ? (
            <p className="px-5 py-4 text-sm text-muted-foreground">Nobody checked in yet today.</p>
          ) : (
            <div className="table-responsive-wrapper">
              <table className="data-table">
                <thead>
                  <tr><th>Time</th><th>Visitor</th><th>Home club</th><th>Fee</th><th>Payment</th></tr>
                </thead>
                <tbody>
                  {visitors.map(v => (
                    <tr key={v.id}>
                      <td className="tnum text-sm">{new Date(v.created_at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</td>
                      <td className="font-medium">{v.name}</td>
                      <td className="text-sm">{v.club}</td>
                      <td className="tnum text-sm">{formatKes(v.rate_kes)}</td>
                      <td className="text-sm text-muted-foreground">{v.payment === 'at_shop' ? 'At the shop' : v.payment}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}

function PreviewPanel({ lookup, checkingIn, onCheckIn, onNext }: {
  lookup: Lookup
  checkingIn: boolean
  onCheckIn: (p: PassPreview) => void
  onNext: () => void
}) {
  if (lookup.status === 'idle' || lookup.status === 'loading') {
    return (
      <div className="card p-10 text-center text-muted-foreground">
        <QrCode size={40} className="mx-auto mb-3 opacity-60" />
        <p className="font-medium text-foreground">{lookup.status === 'loading' ? 'Looking up the pass…' : 'Scan a visitor’s pass'}</p>
        <p className="text-sm mt-1">Their membership, handicap and fee show here, checked live with their home club.</p>
      </div>
    )
  }
  if (lookup.status === 'not_found') {
    return (
      <div className="card p-6" style={{ borderColor: '#b91c1c', borderWidth: 1.5 }}>
        <div className="flex items-start gap-3">
          <CircleAlert className="text-red-700 shrink-0" size={22} />
          <div>
            <p className="font-semibold text-foreground">No pass matches “{lookup.input.trim()}”</p>
            <p className="text-sm text-muted-foreground mt-1">Check the six characters under the QR. Codes use no O, 0, I or 1. If it still fails, the visitor can reopen the pass in the app.</p>
            <button type="button" className="btn-secondary mt-4" onClick={onNext}>Try again</button>
          </div>
        </div>
      </div>
    )
  }

  const p = lookup.preview
  const done = lookup.status === 'checked_in'
  const problem = done ? null : p.problem
  const edge = done ? 'var(--color-accent-500)' : problem ? '#b91c1c' : 'var(--color-accent-500)'

  return (
    <div className="card" style={{ borderColor: edge, borderWidth: 1.5 }}>
      <div className="p-5 flex items-center gap-4 border-b">
        {p.player_photo_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.player_photo_url} alt="" className="w-20 h-20 rounded-full object-cover shrink-0" />
        ) : (
          <Initials name={p.player_name ?? '?'} size={80} />
        )}
        <div className="min-w-0">
          <p className="text-xl font-semibold text-foreground">{p.player_name ?? 'Unknown visitor'}</p>
          <p className="text-sm text-foreground">{p.home_club_name ?? 'Home club unknown'}</p>
          <div className="flex flex-wrap gap-2 mt-2">
            <span className={p.good_standing ? 'badge badge-active' : 'badge badge-suspended'}>
              {p.good_standing ? 'Good standing' : 'Not in good standing'}
            </span>
            {p.membership_type && <span className="badge bg-muted text-muted-foreground">{MEMBERSHIP_TYPE_LABEL[p.membership_type] ?? p.membership_type} member</span>}
          </div>
        </div>
      </div>

      <div className="px-5 py-2">
        <Fact label="Handicap index">
          {p.handicap_index == null ? '—' : Number(p.handicap_index).toFixed(1)}
          {p.handicap_as_of && <span className="text-muted-foreground font-normal"> · as of {new Date(p.handicap_as_of).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span>}
        </Fact>
        <Fact label="Booked for">{formatDay(p.play_date)} · {p.holes} holes</Fact>
        <Fact label="Visits used">{p.visits_cap == null ? `${p.visits_used ?? 0} (no limit)` : `${p.visits_used ?? 0} of ${p.visits_cap} this period`}</Fact>
        <Fact label="Fee due at the shop"><span className="text-lg tnum">{formatKes(p.fee_kes)}</span></Fact>
      </div>

      <div className="p-5 border-t">
        {done ? (
          <div className="flex flex-wrap items-center gap-3">
            <CircleCheck className="shrink-0" size={22} style={{ color: 'var(--color-accent-700)' }} />
            <p className="flex-1 font-medium text-foreground">Checked in. Collect {formatKes(p.fee_kes)} at the shop.</p>
            <button type="button" className="btn-primary" onClick={onNext}><ScanLine size={16} /> Next visitor</button>
          </div>
        ) : problem ? (
          <div>
            <div className="flex items-start gap-3">
              <CircleAlert className="text-red-700 shrink-0" size={22} />
              <div>
                <p className="font-semibold text-foreground">{PROBLEM_TITLE[problem]}</p>
                <p className="text-sm text-muted-foreground mt-0.5">{problemMessage(problem, p)}</p>
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <button type="button" className="btn-primary" disabled>Check in</button>
              <button type="button" className="btn-secondary" onClick={onNext}>Next visitor</button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-3">
            <p className="flex-1 text-sm text-muted-foreground">Everything checks out. Checking in records the visit for both clubs.</p>
            <button type="button" className="btn-primary !py-2.5 !px-6 !text-[15px]" disabled={checkingIn} onClick={() => onCheckIn(p)}>
              <CircleCheck size={17} /> {checkingIn ? 'Checking in…' : 'Check in'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

/** Reads a pass QR with the camera, where the browser has BarcodeDetector. */
function Scanner({ onRead }: { onRead: (value: string) => void }) {
  const [supported, setSupported] = useState<boolean | null>(null)
  const [on, setOn] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const video = useRef<HTMLVideoElement>(null)
  const onReadRef = useRef(onRead)
  useEffect(() => {
    onReadRef.current = onRead
  }, [onRead])

  useEffect(() => {
    const Ctor = detectorCtor()
    if (!Ctor || !navigator.mediaDevices?.getUserMedia) {
      setSupported(false)
      return
    }
    if (!Ctor.getSupportedFormats) {
      setSupported(true)
      return
    }
    Ctor.getSupportedFormats().then(f => setSupported(f.includes('qr_code'))).catch(() => setSupported(false))
  }, [])

  useEffect(() => {
    if (!on) return
    let stream: MediaStream | null = null
    let timer: ReturnType<typeof setTimeout> | null = null
    let stopped = false
    const Ctor = detectorCtor()
    if (!Ctor) return
    const detector = new Ctor({ formats: ['qr_code'] })

    const tick = async () => {
      if (stopped || !video.current) return
      try {
        const codes = video.current.readyState >= 2 ? await detector.detect(video.current) : []
        const hit = codes.find(c => parsePassInput(c.rawValue))
        if (hit) {
          setOn(false)
          onReadRef.current(hit.rawValue)
          return
        }
      } catch {
        // A frame that can't be read; try the next one.
      }
      timer = setTimeout(tick, 250)
    }

    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: 'environment' }, audio: false })
      .then(s => {
        stream = s
        if (stopped) return s.getTracks().forEach(t => t.stop())
        if (video.current) {
          video.current.srcObject = s
          video.current.play().catch(() => {})
        }
        tick()
      })
      .catch(e => {
        setOn(false)
        setError(e?.name === 'NotAllowedError' ? 'The browser wasn’t allowed to use the camera. Allow it in the address bar, or type the code.' : 'No camera found. Type the code instead.')
      })

    return () => {
      stopped = true
      if (timer) clearTimeout(timer)
      stream?.getTracks().forEach(t => t.stop())
    }
  }, [on])

  if (supported === false) {
    return (
      <div className="card p-5 flex items-start gap-3">
        <CameraOff className="text-muted-foreground shrink-0" size={20} />
        <div>
          <p className="font-medium text-foreground">This browser can’t read QR codes</p>
          <p className="text-sm text-muted-foreground mt-0.5">Type the six-character code under the visitor’s QR below. Chrome or Edge on a laptop or Android tablet can scan.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="card overflow-hidden">
      {on ? (
        <div className="relative bg-black aspect-[4/3]">
          <video ref={video} className="absolute inset-0 w-full h-full object-cover" muted playsInline />
          <div className="absolute inset-[18%] rounded-2xl border-2 border-white/80 pointer-events-none" />
          <button type="button" className="btn-secondary !bg-background absolute bottom-3 right-3" onClick={() => setOn(false)}>Stop</button>
        </div>
      ) : (
        <div className="p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl flex items-center justify-center bg-muted shrink-0"><Camera size={20} /></div>
          <div className="flex-1">
            <p className="font-medium text-foreground">Scan the pass</p>
            <p className="text-sm text-muted-foreground">{error ?? 'Hold the visitor’s phone up to this device’s camera.'}</p>
          </div>
          <button type="button" className="btn-primary" disabled={supported === null} onClick={() => { setError(null); setOn(true) }}>
            <ScanLine size={16} /> Start camera
          </button>
        </div>
      )}
    </div>
  )
}
