'use client'

import { useEffect, useMemo, useState } from 'react'
import { FileDown } from 'lucide-react'
import { createClient } from '@/lib/supabase-client'
import { toast } from '@/components/mascot-toast'
import { MascotState } from '@/components/mascot'
import { TableSkeleton } from '@/components/ui/table-skeleton'
import { formatKes, lastMonths, reportCsv, totalsByPartner, type MonthlyReportRow, type ReportRow } from '@/lib/reciprocal'
import type { ReciprocalData } from './data'
import { SectionTitle } from './ui'

const RANGES = [3, 6, 12] as const

export function ReportsTab({ data }: { data: ReciprocalData }) {
  const [months, setMonths] = useState<(typeof RANGES)[number]>(3)
  const [rows, setRows] = useState<MonthlyReportRow[] | null>(null)
  const range = useMemo(() => lastMonths(months), [months])

  useEffect(() => {
    let live = true
    const load = async () => {
      setRows(null)
      const supabase = createClient()
      // reciprocal_report sums a date range; one call per month gives the monthly view.
      const results = await Promise.all(range.map(m => supabase.rpc('reciprocal_report', { p_from: m.from, p_to: m.to })))
      if (!live) return
      const failed = results.find(r => r.error)
      if (failed?.error) {
        toast.error('Couldn’t load the report.', failed.error.message)
        setRows([])
        return
      }
      setRows(results.flatMap((r, i) => ((r.data ?? []) as ReportRow[]).map(row => ({ ...row, month: range[i].label }))))
    }
    load()
    return () => {
      live = false
    }
  }, [range])

  const totals = useMemo(() => totalsByPartner(rows ?? []), [rows])
  const visible = (rows ?? []).filter(r => r.visits_in || r.visits_out)

  const download = () => {
    if (!rows) return
    const blob = new Blob([reportCsv(visible)], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `reciprocal-visits-${data.clubName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${range[0].key}-to-${range[range.length - 1].key}.csv`
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-lg border p-0.5" role="group" aria-label="Period">
          {RANGES.map(n => (
            <button
              key={n}
              type="button"
              aria-pressed={months === n}
              onClick={() => setMonths(n)}
              className={`rounded-md px-3 py-1.5 text-sm font-medium ${months === n ? 'bg-muted text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
            >
              Last {n} months
            </button>
          ))}
        </div>
        <button type="button" className="btn-secondary" disabled={!rows || visible.length === 0} onClick={download}>
          <FileDown size={16} /> Export CSV
        </button>
      </div>

      {rows === null ? (
        <TableSkeleton />
      ) : totals.every(t => !t.visits_in && !t.visits_out) ? (
        <div className="card">
          <MascotState title="No reciprocal visits in this period">Visits show here once visitors are checked in, or your members are checked in at a partner club.</MascotState>
        </div>
      ) : (
        <>
          <section>
            <SectionTitle>{range[0].label} to {range[range.length - 1].label}</SectionTitle>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {totals.filter(t => t.visits_in || t.visits_out).map(t => (
                <div key={t.partner_club_id} className="card p-5">
                  <p className="font-semibold text-foreground">{t.partner_name}</p>
                  <div className="grid grid-cols-3 gap-2 mt-4">
                    <Stat label="Their members here" value={t.visits_in} />
                    <Stat label="Ours there" value={t.visits_out} />
                    <Stat label="Balance" value={t.balance > 0 ? `+${t.balance}` : String(t.balance)} />
                  </div>
                  <p className="text-sm text-muted-foreground mt-4">
                    Fees collected: <span className="font-medium text-foreground tnum">{formatKes(t.fees_in_kes)}</span>
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">{balanceLine(t)}</p>
                </div>
              ))}
            </div>
          </section>

          <section>
            <SectionTitle>By month</SectionTitle>
            <div className="card">
              <div className="table-responsive-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Month</th>
                      <th>Partner club</th>
                      <th className="text-right">Their members here</th>
                      <th className="text-right">Ours there</th>
                      <th className="text-right">Balance</th>
                      <th className="text-right">Fees collected</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visible.map(r => (
                      <tr key={`${r.month}-${r.partner_club_id}`}>
                        <td className="text-sm whitespace-nowrap">{r.month}</td>
                        <td className="font-medium">{r.partner_name}</td>
                        <td className="text-right tnum">{r.visits_in}</td>
                        <td className="text-right tnum">{r.visits_out}</td>
                        <td className="text-right tnum">{r.balance > 0 ? `+${r.balance}` : r.balance}</td>
                        <td className="text-right tnum">{formatKes(r.fees_in_kes)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">Balance is their members’ visits here minus your members’ visits there. Fees are what visitors paid at your shop at the reciprocal rate.</p>
          </section>
        </>
      )}
    </div>
  )
}

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <div>
      <p className="text-2xl font-semibold tnum text-foreground">{value}</p>
      <p className="text-xs text-muted-foreground leading-tight">{label}</p>
    </div>
  )
}

function balanceLine(t: ReportRow) {
  if (t.balance === 0) return 'Even: as many visits each way.'
  return t.balance > 0
    ? `You hosted ${t.balance} more visit${t.balance === 1 ? '' : 's'} than your members made.`
    : `Your members made ${-t.balance} more visit${t.balance === -1 ? '' : 's'} than you hosted.`
}
