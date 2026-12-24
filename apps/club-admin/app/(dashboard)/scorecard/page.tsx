'use client'
import { EmptyState } from '@/components/empty-state'
import { FeatureTip } from '@/components/feature-tip'
import { toast } from '@/components/toast'

import { useState, useEffect, useCallback, Fragment } from 'react'
import { createClient } from '@/lib/supabase-client'
import { Plus, Trash2, Save, AlertTriangle, CheckCircle2, Info } from 'lucide-react'
import {
  validateScorecard,
  hasBlockingErrors,
  parTotal,
  teeTotal,
  type HoleRow,
  type TeeRow,
  type Issue,
} from '@/lib/scorecard-validation'
import { HeaderSkeleton, CardSkeleton, RowsSkeleton } from '@/components/ui/page-skeletons'
import { getCurrentUser, getCurrentAdminRow } from '@/lib/current-admin'

const GENDERS = ['men', 'women', 'unisex']

const emptyHole = (holeNumber: number): HoleRow => ({
  holeNumber, par: null, si: {}, si9: {}, yardages: {},
})

const numOrNull = (v: string) => (v === '' ? null : parseInt(v))

/** A copy of a per-tee map without one tee's entry. */
const withoutTee = <T,>(byTee: Record<string, T>, teeId: string): Record<string, T> => {
  const copy = { ...byTee }
  delete copy[teeId]
  return copy
}

export default function ScorecardPage() {
  const supabase = createClient()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [courseId, setCourseId] = useState<string | null>(null)
  const [clubName, setClubName] = useState('')
  const [holeCount, setHoleCount] = useState(18)
  const [rowCount, setRowCount] = useState(18)
  const [dataVerified, setDataVerified] = useState(false)
  const [dataSource, setDataSource] = useState<string | null>(null)

  const [tees, setTees] = useState<TeeRow[]>([])
  const [holes, setHoles] = useState<HoleRow[]>([])

  const load = async () => {
    setLoading(true)
    try {
      const user = await getCurrentUser()
      if (!user) return

      const { data: admin } = await getCurrentAdminRow()

      const club = Array.isArray(admin?.clubs) ? admin.clubs[0] : admin?.clubs
      const cid = club?.course_id ?? null
      setClubName(club?.name ?? '')
      setCourseId(cid)
      if (!cid) return

      const { data: course } = await supabase
        .from('Course')
        .select('"holesCount", "dataVerified", "dataSource"')
        .eq('id', cid)
        .maybeSingle()

      const courseHoles = course?.holesCount ?? 18
      setHoleCount(courseHoles)
      setDataVerified(course?.dataVerified ?? false)
      setDataSource(course?.dataSource ?? null)

      const { data: teeRows } = await supabase
        .from('Tee')
        .select('id, name, gender, "courseRating", "slopeRating"')
        .eq('courseId', cid)
        .order('name')

      const loadedTees: TeeRow[] = (teeRows ?? []).map(t => ({
        id: t.id,
        name: t.name,
        gender: t.gender ?? 'men',
        courseRating: t.courseRating,
        slopeRating: t.slopeRating,
      }))
      setTees(loadedTees)

      const { data: holeRows } = await supabase
        .from('CourseHole')
        .select('"teeId", "holeNumber", par, "handicapIndex", "nineHoleIndex", distance')
        .eq('courseId', cid)

      // A nine-hole course played twice has an 18-row card (holes 10-18 are
      // the second loop), so show 18 rows if any are already stored.
      const maxStored = Math.max(0, ...(holeRows ?? []).map(r => r.holeNumber as number))
      const count = maxStored > 9 ? 18 : courseHoles
      setRowCount(count)

      // Par is a property of the hole; stroke index and yardage are per tee.
      const built: HoleRow[] = Array.from({ length: count }, (_, i) => emptyHole(i + 1))
      const legacy: Record<number, { si: number | null; si9: number | null }> = {}

      for (const r of holeRows ?? []) {
        const idx = (r.holeNumber as number) - 1
        if (idx < 0 || idx >= count) continue
        const row = built[idx]
        if (row.par == null && r.par != null) row.par = r.par
        if (r.teeId) {
          row.si[r.teeId] = r.handicapIndex ?? null
          row.si9[r.teeId] = r.nineHoleIndex ?? null
          row.yardages[r.teeId] = r.distance ?? null
        } else {
          legacy[idx] = { si: r.handicapIndex ?? null, si9: r.nineHoleIndex ?? null }
        }
      }

      // Rows stored before stroke index was per tee apply to every tee.
      for (const [idx, v] of Object.entries(legacy)) {
        for (const t of loadedTees) {
          const row = built[Number(idx)]
          if (row.si[t.id] == null) row.si[t.id] = v.si
          if (row.si9[t.id] == null) row.si9[t.id] = v.si9
        }
      }

      setHoles(built)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { queueMicrotask(load) }, [])

  const issues: Issue[] = holes.length ? validateScorecard(holes, tees) : []
  const blocked = hasBlockingErrors(issues)

  const setHole = useCallback((idx: number, patch: Partial<HoleRow>) => {
    setHoles(prev => prev.map((h, i) => (i === idx ? { ...h, ...patch } : h)))
  }, [])

  const setTeeValue = useCallback(
    (idx: number, field: 'si' | 'si9' | 'yardages', teeId: string, value: number | null) => {
      setHoles(prev => prev.map((h, i) =>
        i === idx ? { ...h, [field]: { ...h[field], [teeId]: value } } : h
      ))
    }, [])

  // 18 rows for a nine-hole course played twice: holes 10-18 are the second
  // loop, with their own stroke indexes (and often their own yardages).
  const changeRowCount = (count: number) => {
    if (count < holes.length && !confirm(`Remove holes ${count + 1}–${holes.length} from the card?`)) return
    setRowCount(count)
    setHoles(prev => Array.from({ length: count }, (_, i) => prev[i] ?? emptyHole(i + 1)))
  }

  const copyStrokeIndex = (fromId: string, toId: string) => {
    setHoles(prev => prev.map(h => ({
      ...h,
      si: { ...h.si, [toId]: h.si[fromId] ?? null },
      si9: { ...h.si9, [toId]: h.si9[fromId] ?? null },
    })))
  }

  const addTee = () => {
    const name = prompt('Tee name (e.g. Blue, White, Yellow, Red)')?.trim()
    if (!name) return
    const id = `${courseId}-${name.toLowerCase().replace(/\s+/g, '-')}`
    if (tees.some(t => t.id === id)) { toast.error('That tee already exists.'); return }
    setTees(prev => [...prev, { id, name, gender: 'men', courseRating: null, slopeRating: null }])
    // Most tees share the stroke index; start from the first tee's and let
    // the club change it (e.g. "Course 2" on a nine-hole course).
    if (tees[0]) copyStrokeIndex(tees[0].id, id)
  }

  const removeTee = (id: string) => {
    if (!confirm('Remove this tee and its yardages?')) return
    setTees(prev => prev.filter(t => t.id !== id))
    setHoles(prev => prev.map(h => {
      return { ...h, yardages: withoutTee(h.yardages, id), si: withoutTee(h.si, id), si9: withoutTee(h.si9, id) }
    }))
  }

  const save = async () => {
    if (!courseId || blocked) return
    setSaving(true)
    try {
      // Upsert tees.
      const { error: teeErr } = await supabase.from('Tee').upsert(
        tees.map(t => ({
          id: t.id,
          courseId,
          name: t.name,
          gender: t.gender,
          courseRating: t.courseRating,
          slopeRating: t.slopeRating,
          par: parTotal(holes),
          yardage: teeTotal(holes, t.id),
        })),
        { onConflict: 'id' }
      )
      if (teeErr) throw teeErr

      // Replace this course's holes wholesale — simpler and safer than
      // diffing, and the unique index would reject any stale duplicate.
      const { error: delErr } = await supabase.from('CourseHole').delete().eq('courseId', courseId)
      if (delErr) throw delErr

      const holeRows = tees.flatMap(t =>
        holes.map(h => ({
          id: `${t.id}-h${h.holeNumber}`,
          courseId,
          teeId: t.id,
          holeNumber: h.holeNumber,
          par: h.par,
          handicapIndex: h.si[t.id] ?? null,
          nineHoleIndex: h.si9[t.id] ?? null,
          distance: h.yardages[t.id] ?? null,
        }))
      )

      const { error: holeErr } = await supabase.from('CourseHole').insert(holeRows)
      if (holeErr) throw holeErr

      const user = await getCurrentUser()
      const { error: courseErr } = await supabase
        .from('Course')
        .update({
          par18: parTotal(holes),
          dataVerified: true,
          dataSource: 'official-card',
          verifiedAt: new Date().toISOString(),
          verifiedBy: user?.id ?? null,
        })
        .eq('id', courseId)
      if (courseErr) throw courseErr

      setDataVerified(true)
      setDataSource('official-card')
      toast.success('Scorecard saved and verified.', 'Players see it on their next round.')
    } catch (err) {
      console.error(err)
      toast.error('Couldn\'t save the scorecard.', String((err as { message?: unknown }).message ?? err))
    } finally {
      setSaving(false)
    }
  }

  if (loading) return (
    <div>
      <HeaderSkeleton />
      <CardSkeleton lines={2} className="mb-6" />
      <div className="card p-6 mb-6"><RowsSkeleton rows={2} cols={5} /></div>
      <div className="card p-6"><RowsSkeleton rows={18} cols={5} /></div>
    </div>
  )

  if (!courseId) {
    return (
      <div>
        <div className="card p-8 text-center text-text-muted">
          This club isn&apos;t linked to a course yet, so there&apos;s no scorecard to edit.
          Ask the platform admin to link a course to {clubName || 'this club'}.
        </div>
      </div>
    )
  }

  const errors = issues.filter(i => i.level === 'error')
  const warnings = issues.filter(i => i.level === 'warning')

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold" style={{ color: 'var(--color-text)' }}>Scorecard</h1>
        <p className="text-sm mt-0.5" style={{ color: 'var(--color-text-muted)' }}>
          Enter your official card — par, stroke index and yardages. This drives handicap
          calculations in the player app, so it must match the printed card exactly.
        </p>
      </div>

      <FeatureTip id="nine-hole-si" title="New: 9-hole stroke index">
        Nine-hole courses can now give each nine its own 1–9 stroke index, so a player on the
        front nine gets the right strokes. Fill in the &quot;9-hole SI&quot; column next to each hole.
      </FeatureTip>

      {!dataVerified && (
        <div className="card p-4 mb-6 flex items-center gap-4 border-l-4 border-amber-400">
          <div className="text-sm">
            <span className="font-semibold">This card isn&apos;t checked yet.</span>{' '}
            The scorecard players see was filled in from public sources, and the stroke
            indexes are placeholders. Enter your official card below so handicaps come out
            right. Saving it marks the course verified.
            {dataSource && <span className="text-text-muted"> (current source: {dataSource})</span>}
          </div>
        </div>
      )}

      {dataVerified && (
        <div className="card p-4 mb-6 flex items-center gap-3 border-l-4 border-green-500">
          <CheckCircle2 size={18} className="text-green-600 shrink-0" />
          <div className="text-sm">
            <span className="font-medium">Verified.</span>{' '}
            <span className="text-text-muted">This scorecard is being used for official handicap calculations.</span>
          </div>
        </div>
      )}

      {/* Tees */}
      <div className="card p-6 mb-6">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h3 className="font-medium">Tees</h3>
            <p className="text-sm text-text-muted">Course and slope ratings come from your KGU rating certificate.</p>
          </div>
          <button onClick={addTee} className="flex items-center gap-1.5 bg-primary text-white rounded-xl px-4 py-2 text-sm font-medium">
            <Plus size={16} /> Add Tee
          </button>
        </div>

        {tees.length === 0 ? (
          <EmptyState title="No tees yet">Add a tee to start entering the card.</EmptyState>
        ) : (
          <div className="space-y-2">
            {tees.map((t, i) => (
              <div key={t.id} className="flex items-center gap-3 p-3 rounded-xl border border-light flex-wrap">
                <span className="font-medium w-24">{t.name}</span>
                <select
                  value={t.gender}
                  onChange={e => setTees(prev => prev.map((x, j) => j === i ? { ...x, gender: e.target.value } : x))}
                  className="bg-background border rounded-lg px-3 py-1.5 text-sm capitalize"
                >
                  {GENDERS.map(g => <option key={g} value={g}>{g}</option>)}
                </select>
                <label className="text-sm text-text-muted">Course rating</label>
                <input
                  type="number" step="0.1" value={t.courseRating ?? ''}
                  onChange={e => setTees(prev => prev.map((x, j) => j === i ? { ...x, courseRating: e.target.value === '' ? null : parseFloat(e.target.value) } : x))}
                  className="w-20 bg-background border rounded-lg px-3 py-1.5 text-sm"
                />
                <label className="text-sm text-text-muted">Slope</label>
                <input
                  type="number" value={t.slopeRating ?? ''}
                  onChange={e => setTees(prev => prev.map((x, j) => j === i ? { ...x, slopeRating: e.target.value === '' ? null : parseFloat(e.target.value) } : x))}
                  className="w-20 bg-background border rounded-lg px-3 py-1.5 text-sm"
                />
                <span className="text-sm text-text-muted ml-auto">{teeTotal(holes, t.id)} yds</span>
                <button onClick={() => removeTee(t.id)} className="p-2 rounded-lg hover:bg-red-50 text-red-600">
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Hole grid */}
      <div className="card p-6 mb-6">
        <div className="flex justify-between items-start mb-4 gap-4 flex-wrap">
          <div>
            <h3 className="font-medium">Holes</h3>
            <p className="text-sm text-text-muted max-w-2xl">
              Stroke index and yardage are entered per tee, because they can differ (e.g. Course 1 and
              Course 2 on a nine-hole course). The optional <strong>9-hole SI</strong> is the small number
              on the card, used only when a player plays just the front or back nine.
            </p>
          </div>
          <label className="text-sm flex items-center gap-2">
            Card rows
            <select
              value={rowCount}
              onChange={e => changeRowCount(parseInt(e.target.value))}
              className="bg-background border rounded-lg px-3 py-1.5 text-sm"
            >
              <option value={9}>9 holes</option>
              <option value={18}>18 holes{holeCount === 9 ? ' (nine played twice)' : ''}</option>
            </select>
          </label>
        </div>
        {tees.length > 1 && (
          <div className="flex flex-wrap gap-2 mb-4 text-sm">
            {tees.slice(1).map(t => (
              <button
                key={t.id}
                onClick={() => copyStrokeIndex(tees[0].id, t.id)}
                className="px-3 py-1.5 rounded-lg border border-light hover:bg-gray-50"
              >
                Copy stroke indexes from {tees[0].name} to {t.name}
              </button>
            ))}
          </div>
        )}
        <div className="table-responsive-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th rowSpan={2}>Hole</th>
                <th rowSpan={2}>Par</th>
                {tees.map(t => <th key={t.id} colSpan={3} className="text-center">{t.name}</th>)}
              </tr>
              <tr>
                {tees.map(t => (
                  <Fragment key={t.id}>
                    <th>SI</th>
                    <th>9-hole SI</th>
                    <th>Yds</th>
                  </Fragment>
                ))}
              </tr>
            </thead>
            <tbody>
              {holes.map((h, i) => (
                <tr key={h.holeNumber}>
                  <td className="font-mono font-medium">{h.holeNumber}</td>
                  <td>
                    <input
                      type="number" min={3} max={6} value={h.par ?? ''}
                      onChange={e => setHole(i, { par: numOrNull(e.target.value) })}
                      className="w-14 bg-background border rounded-lg px-2 py-1 text-sm"
                    />
                  </td>
                  {tees.map(t => (
                    <Fragment key={t.id}>
                      <td>
                        <input
                          type="number" min={1} max={rowCount} value={h.si[t.id] ?? ''}
                          onChange={e => setTeeValue(i, 'si', t.id, numOrNull(e.target.value))}
                          className="w-14 bg-background border rounded-lg px-2 py-1 text-sm"
                        />
                      </td>
                      <td>
                        <input
                          type="number" min={1} max={9} value={h.si9[t.id] ?? ''}
                          onChange={e => setTeeValue(i, 'si9', t.id, numOrNull(e.target.value))}
                          className="w-14 bg-background border rounded-lg px-2 py-1 text-sm"
                        />
                      </td>
                      <td>
                        <input
                          type="number" value={h.yardages[t.id] ?? ''}
                          onChange={e => setTeeValue(i, 'yardages', t.id, numOrNull(e.target.value))}
                          className="w-20 bg-background border rounded-lg px-2 py-1 text-sm"
                        />
                      </td>
                    </Fragment>
                  ))}
                </tr>
              ))}
              <tr className="font-medium bg-gray-50">
                <td>Total</td>
                <td>{parTotal(holes)}</td>
                {tees.map(t => (
                  <Fragment key={t.id}>
                    <td /><td />
                    <td>{teeTotal(holes, t.id)}</td>
                  </Fragment>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Validation */}
      {(errors.length > 0 || warnings.length > 0) && (
        <div className="card p-6 mb-6">
          <h3 className="font-medium mb-3">Checks</h3>
          <div className="space-y-2">
            {errors.map((issue, i) => (
              <div key={`e${i}`} className="flex items-start gap-2 text-sm text-red-700">
                <AlertTriangle size={16} className="mt-0.5 shrink-0" />
                <span>{issue.message}</span>
              </div>
            ))}
            {warnings.map((issue, i) => (
              <div key={`w${i}`} className="flex items-start gap-2 text-sm text-amber-700">
                <Info size={16} className="mt-0.5 shrink-0" />
                <span>{issue.message}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex items-center gap-3">
        <button
          onClick={save}
          disabled={blocked || saving || tees.length === 0}
          className={`flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-sm font-medium ${
            blocked || saving || tees.length === 0
              ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
              : 'bg-primary text-white'
          }`}
        >
          <Save size={16} /> {saving ? 'Saving…' : 'Save & mark verified'}
        </button>
        {blocked && (
          <span className="text-sm text-text-muted">
            Fix the errors above before saving — this data drives handicap calculations.
          </span>
        )}
      </div>
    </div>
  )
}
