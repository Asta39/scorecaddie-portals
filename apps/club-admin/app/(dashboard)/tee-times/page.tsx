'use client'
import { EmptyState } from '@/components/empty-state'
import { FeatureTip } from '@/components/feature-tip'
import { toast } from '@/components/toast'

import { useState, useEffect, Fragment } from 'react'
import { createClient } from '@/lib/supabase-client'
import { FileDown } from 'lucide-react'
import jsPDF from 'jspdf'
import autoTable, { type CellDef } from 'jspdf-autotable'
import { computeHandicaps, formatHandicaps, type HandicapTee } from '@/lib/handicap'
import { RowsSkeleton } from '@/components/ui/page-skeletons'
import { getCurrentUser, getCurrentAdminRow } from '@/lib/current-admin'
import { formatKes } from '@/lib/reciprocal'
import { clubToday } from '@/lib/dates'

/** A booking made at the reciprocal rate: whose pass it is, their home club, the fee. */
type ReciprocalBooking = { playerId: string | null; homeClub: string; fee: number | null }
type SheetPlayer = { user_id: string | null; custom_name: string | null; booking_id?: string }
type SheetMembership = { club_id: string; status: string }
type BookedPlayer = SheetPlayer & {
  User: { name: string | null; handicap: number | null; player_club_memberships: SheetMembership[] | null } | null
}
type SheetBooking = { id: string; tee_time: string; casual_tee_time_players: BookedPlayer[] }
type TimeSlot = { time_slot: string; remaining_capacity: number; is_blocked: boolean; block_reason: string | null }

function ReciprocalBadge({ r, compact }: { r: ReciprocalBooking; compact?: boolean }) {
  return (
    <span
      className={compact
        ? 'block text-[11px] font-medium leading-tight mt-0.5 text-amber-800'
        : 'px-2.5 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-800 whitespace-nowrap'}
      title="Reciprocal visitor: check them in on the Reciprocal page"
    >
      Reciprocal · {r.homeClub}{r.fee != null ? ` · ${formatKes(r.fee)}` : ''}
    </span>
  )
}

export default function TeeTimesPage() {
  const supabase = createClient()
  const [activeTab, setActiveTab] = useState<'sheet' | 'settings'>('sheet')
  const [clubId, setClubId] = useState<string | null>(null)
  // course_tee_time_settings / casual_tee_time_bookings key off Course.id (text),
  // a different id space than clubs.id — must not conflate the two.
  const [courseId, setCourseId] = useState<string | null>(null)
  const [clubName, setClubName] = useState<string>('')
  const [loading, setLoading] = useState(true)
  
  // Settings State
  const [interval, setInterval] = useState(10)
  const [firstTime, setFirstTime] = useState('06:30:00')
  const [lastTime, setLastTime] = useState('18:00:00')
  const [maxPlayers, setMaxPlayers] = useState(4)
  const [advanceDays, setAdvanceDays] = useState(14)
  const [savingSettings, setSavingSettings] = useState(false)
  // Tee used for Course Handicap on the sheet, and the handicap allowance (%)
  // used for Playing Handicap.
  const [handicapTeeId, setHandicapTeeId] = useState<string | null>(null)
  const [allowance, setAllowance] = useState(95)
  const [tees, setTees] = useState<{ id: string; name: string; courseRating: number | null; slopeRating: number | null; par: number | null }[]>([])

  // Sheet State
  const [selectedDate, setSelectedDate] = useState(clubToday())
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([])
  const [bookings, setBookings] = useState<SheetBooking[]>([])
  const [reciprocal, setReciprocal] = useState<Map<string, ReciprocalBooking>>(new Map())
  const [expandedRow, setExpandedRow] = useState<string | null>(null)
  const [sheetView, setSheetView] = useState<'grid' | 'list'>('grid')

  useEffect(() => {
    const loadClub = async () => {
      const user = await getCurrentUser()
      if (user) {
        const { data: admin } = await getCurrentAdminRow()
        if (admin) {
          setClubId(admin.club_id)
          const club = Array.isArray(admin.clubs) ? admin.clubs[0] : admin.clubs
          setCourseId(club?.course_id ?? null)
          setClubName(club?.name ?? '')
        }
      }
      setLoading(false)
    }
    loadClub()
  }, [])

  const loadSettings = async () => {
    const { data } = await supabase
      .from('course_tee_time_settings')
      .select('*')
      .eq('course_id', courseId)
      .single()

    if (data) {
      setInterval(data.tee_interval_minutes)
      setFirstTime(data.first_tee_time)
      setLastTime(data.last_tee_time)
      setMaxPlayers(data.max_players_per_slot)
      setAdvanceDays(data.advance_booking_days)
      setHandicapTeeId(data.handicap_tee_id ?? null)
      setAllowance(Number(data.handicap_allowance ?? 95))
    }

    const { data: teeRows } = await supabase
      .from('Tee')
      .select('id, name, "courseRating", "slopeRating", par')
      .eq('courseId', courseId)
      .order('name')
    setTees(teeRows ?? [])
  }

  const handicapTee: HandicapTee | null = (() => {
    const t = tees.find(x => x.id === handicapTeeId)
    if (!t || t.courseRating == null || t.slopeRating == null || t.par == null) return null
    return { courseRating: t.courseRating, slopeRating: t.slopeRating, par: t.par }
  })()

  const playerHandicapText = (p: BookedPlayer) =>
    p.custom_name ? '' : formatHandicaps(p.User?.handicap, computeHandicaps(p.User?.handicap, handicapTee, allowance))

  // Only the player whose pass it is gets the badge; their own guests don't.
  const reciprocalOf = (p: SheetPlayer): ReciprocalBooking | null => {
    const r = p.booking_id ? reciprocal.get(p.booking_id) : undefined
    if (!r || p.custom_name) return null
    return r.playerId == null || r.playerId === p.user_id ? r : null
  }

  const isAway = (p: BookedPlayer) =>
    !p.custom_name &&
    !(p.User?.player_club_memberships ?? []).some(m => m.club_id === clubId && m.status === 'active')

  const saveSettings = async () => {
    if (!courseId) return
    setSavingSettings(true)
    const { error } = await supabase.from('course_tee_time_settings').upsert({
      course_id: courseId,
      tee_interval_minutes: interval,
      first_tee_time: firstTime,
      last_tee_time: lastTime,
      max_players_per_slot: maxPlayers,
      advance_booking_days: advanceDays,
      handicap_tee_id: handicapTeeId,
      handicap_allowance: allowance,
    })
    setSavingSettings(false)
    if (error) {
      toast.error('Couldn\'t save the settings.', error.message)
      return
    }
    toast.success('Tee time settings saved.')
  }

  const loadTeeSheet = async () => {
    if (!courseId) return
    setLoading(true)
    const { data: slots } = await supabase.rpc('get_available_tee_times', {
      p_course_id: courseId,
      p_date: selectedDate
    })

    const { data: bookingsData, error: bookingsError } = await supabase
      .from('casual_tee_time_bookings')
      .select(`
        id, tee_time,
        casual_tee_time_players (
          user_id, custom_name,
          User (
            name, handicap:handicapIndex,
            player_club_memberships!player_club_memberships_player_id_fkey (
              club_id, status
            )
          )
        )
      `)
      .eq('course_id', courseId)
      .eq('booking_date', selectedDate)
      .neq('status', 'CANCELLED')

    if (bookingsError) console.error('Failed to load tee sheet bookings:', bookingsError)

    if (slots) setTimeSlots(slots)
    if (bookingsData) {
      // Players carry their booking's id, so each one can be matched to its rate.
      setBookings((bookingsData as unknown as SheetBooking[]).map(b => ({
        ...b,
        casual_tee_time_players: (b.casual_tee_time_players ?? []).map(p => ({ ...p, booking_id: b.id })),
      })))
    }
    setReciprocal(await loadReciprocalBookings())

    setLoading(false)
  }

  // Reciprocal bookings (rate_type, fee_kes and pass_id come with reciprocal
  // play). Asked for separately so the tee sheet still loads in a database
  // that doesn't have those columns yet.
  const loadReciprocalBookings = async (): Promise<Map<string, ReciprocalBooking>> => {
    const out = new Map<string, ReciprocalBooking>()
    const { data: rows, error } = await supabase
      .from('casual_tee_time_bookings')
      .select('id, fee_kes, pass_id')
      .eq('course_id', courseId)
      .eq('booking_date', selectedDate)
      .eq('rate_type', 'reciprocal')
    if (error || !rows?.length) return out
    type PassRow = { id: string; player_id: string; home_club_id: string }
    const bookingRows = rows as { id: string; fee_kes: number | null; pass_id: string | null }[]
    const passIds = bookingRows.map(r => r.pass_id).filter((id): id is string => !!id)
    const { data: passes } = passIds.length
      ? await supabase.from('reciprocal_passes').select('id, player_id, home_club_id').in('id', passIds)
      : { data: [] as PassRow[] }
    const clubIds = [...new Set(((passes ?? []) as PassRow[]).map(p => p.home_club_id))]
    const { data: clubs } = clubIds.length
      ? await supabase.from('clubs').select('id, name').in('id', clubIds)
      : { data: [] as { id: string; name: string }[] }
    const passOf = new Map(((passes ?? []) as PassRow[]).map(p => [p.id, p]))
    const clubOf = new Map(((clubs ?? []) as { id: string; name: string }[]).map(c => [c.id, c.name]))
    for (const r of bookingRows) {
      const pass = r.pass_id ? passOf.get(r.pass_id) : undefined
      out.set(r.id, { playerId: pass?.player_id ?? null, homeClub: (pass && clubOf.get(pass.home_club_id)) || 'partner club', fee: r.fee_kes ?? null })
    }
    return out
  }

  useEffect(() => {
    if (courseId) {
      queueMicrotask(loadSettings)
    }
  }, [courseId])

  useEffect(() => {
    if (courseId && activeTab === 'sheet') {
      queueMicrotask(loadTeeSheet)
    }
  }, [courseId, activeTab, selectedDate])

  const exportTeeSheetPdf = () => {
    const doc = new jsPDF()
    const pageWidth = doc.internal.pageSize.getWidth()
    const brand: [number, number, number] = [27, 122, 78] // emerald700, matches app brand
    const brandLight: [number, number, number] = [232, 245, 237]

    // Branded header band
    doc.setFillColor(...brand)
    doc.rect(0, 0, pageWidth, 32, 'F')
    doc.setTextColor(255, 255, 255)
    doc.setFontSize(18)
    doc.setFont('helvetica', 'bold')
    doc.text(clubName || 'ScoreCaddie', 14, 15)
    doc.setFontSize(11)
    doc.setFont('helvetica', 'normal')
    const formattedDate = new Date(selectedDate + 'T00:00:00').toLocaleDateString(undefined, {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
    })
    doc.text(`Daily Tee Sheet — ${formattedDate}`, 14, 24)
    doc.setTextColor(0, 0, 0)

    const rows: (string | (CellDef & { content: string; colSpan: number }))[][] = []

    const sortedSlots = [...timeSlots].sort((a, b) => a.time_slot.localeCompare(b.time_slot))
    for (const slot of sortedSlots) {
      const slotBookings = bookings.filter(b => b.tee_time === slot.time_slot)
      const players = slotBookings.flatMap(b => b.casual_tee_time_players)

      if (players.length === 0) continue

      rows.push([
        {
          content: `${slot.time_slot.substring(0, 5)}   ·   ${players.length} of ${maxPlayers} booked`,
          colSpan: 5,
          styles: { fillColor: brandLight, fontStyle: 'bold', textColor: [20, 60, 40], fontSize: 11 },
        },
      ])

      players.forEach((p, idx) => {
        const name = p.custom_name || p.User?.name || 'Unknown'
        const recip = reciprocalOf(p)
        const type = p.custom_name ? 'Guest' : recip ? 'Reciprocal' : isAway(p) ? 'Away' : 'Member'
        const label = recip ? `${name} (${recip.homeClub}${recip.fee != null ? `, ${formatKes(recip.fee)}` : ''})` : name
        const handicap = playerHandicapText(p) || '—'
        rows.push([String(idx + 1), label, type, handicap, ''])
      })
    }

    if (rows.length === 0) {
      doc.setFontSize(11)
      doc.text('No bookings for this date.', 14, 42)
    } else {
      autoTable(doc, {
        startY: 40,
        head: [['#', 'Player', 'Type', 'Handicap', 'Present']],
        body: rows,
        theme: 'grid',
        headStyles: { fillColor: brand, textColor: 255, fontStyle: 'bold' },
        styles: { fontSize: 10, cellPadding: 4, lineColor: [220, 220, 220] },
        columnStyles: {
          0: { halign: 'center', cellWidth: 10 },
          2: { halign: 'center', cellWidth: 26 },
          3: { halign: 'center', cellWidth: 48 },
          4: { halign: 'center', cellWidth: 26, minCellHeight: 12 },
        },
        alternateRowStyles: { fillColor: [250, 251, 249] },
        didDrawCell: (data) => {
          // Draw a checkbox square in the blank "Present" column for the starter to tick.
          if (data.column.index === 4 && data.row.section === 'body' && data.cell.raw === '') {
            const boxSize = 5
            const x = data.cell.x + data.cell.width / 2 - boxSize / 2
            const y = data.cell.y + data.cell.height / 2 - boxSize / 2
            doc.setDrawColor(150, 150, 150)
            doc.rect(x, y, boxSize, boxSize)
          }
        },
      })
    }

    const pageCount = doc.getNumberOfPages()
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i)
      doc.setFontSize(8)
      doc.setTextColor(150, 150, 150)
      doc.text('Generated by ScoreCaddie', 14, doc.internal.pageSize.getHeight() - 8)
      doc.text(`Page ${i} of ${pageCount}`, pageWidth - 30, doc.internal.pageSize.getHeight() - 8)
    }

    doc.save(`tee-sheet-${selectedDate}.pdf`)
  }

  const blockTimeSlot = async (timeSlot: string) => {
    if (!courseId) return
    const reason = prompt("Enter reason for blocking this time:")
    if (!reason) return

    // Create a time string for end time by adding interval
    const [hours, minutes] = timeSlot.split(':').map(Number)
    const endMinutes = minutes + interval
    const endHours = hours + Math.floor(endMinutes / 60)
    const finalEndMinutes = endMinutes % 60
    const endTime = `${endHours.toString().padStart(2, '0')}:${finalEndMinutes.toString().padStart(2, '0')}:00`

    const { error } = await supabase.from('course_blocks').insert({
      course_id: courseId,
      block_date: selectedDate,
      start_time: timeSlot,
      end_time: endTime,
      reason: reason
    })
    if (error) {
      toast.error('Couldn\'t block the slot.', error.message)
      return
    }
    loadTeeSheet()
  }

  return (
    <div className="portal-content">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--color-text)' }}>Casual Tee Times</h1>
          <p className="text-sm mt-0.5" style={{ color: 'var(--color-text-muted)' }}>
            Manage daily casual tee time bookings and limits
          </p>
        </div>
      </div>

      <FeatureTip id="tee-sheet-handicaps" title="New: handicaps on the tee sheet">
        Each booked player now shows their Handicap Index (HI), Course Handicap (CH) and Playing
        Handicap (PH). Pick the tee and allowance under Settings &amp; Configuration.
      </FeatureTip>

      {!loading && !courseId ? (
        <div className="card py-10 text-center text-text-muted">
          This club isn&apos;t linked to a course yet, so casual tee times can&apos;t be managed here.
          Ask the platform admin to link a course to this club.
        </div>
      ) : (
      <>
      {/* Tabs */}
      <div className="flex border-b border-light mb-6">
        <button
          className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
            activeTab === 'sheet'
              ? 'border-primary text-primary'
              : 'border-transparent text-text-muted hover:text-text'
          }`}
          onClick={() => setActiveTab('sheet')}
        >
          Daily Tee Sheet
        </button>
        <button
          className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
            activeTab === 'settings'
              ? 'border-primary text-primary'
              : 'border-transparent text-text-muted hover:text-text'
          }`}
          onClick={() => setActiveTab('settings')}
        >
          Settings & Configuration
        </button>
      </div>

      {activeTab === 'sheet' && (
        <div className="card p-6">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-3">
              <input 
                type="date" 
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="bg-background border rounded-xl px-4 py-2 outline-none text-sm font-medium"
              />
              <div className="flex rounded-xl border overflow-hidden text-sm">
                {(['grid', 'list'] as const).map(v => (
                  <button
                    key={v}
                    onClick={() => setSheetView(v)}
                    className={`px-3 py-2 capitalize ${sheetView === v ? 'bg-primary text-white' : 'hover:bg-gray-50'}`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>
            <button className="btn-secondary" onClick={exportTeeSheetPdf}>
              <FileDown size={18} />
              Export PDF
            </button>
          </div>
          
          {!loading && !handicapTee && (
            <p className="text-xs text-text-muted mb-4">
              Showing Handicap Index only. To show Course and Playing Handicap, pick a tee under
              Settings &amp; Configuration (the tee needs its course rating and slope on the Scorecard page).
            </p>
          )}
          {!loading && timeSlots.length > 0 && (
            timeSlots.every(s => s.remaining_capacity === 0) ? (
              <div className="card flex items-center gap-3 px-4 py-3 mb-4">
                <p className="font-semibold text-foreground">Fully booked. Every slot is taken.</p>
              </div>
            ) : bookings.length === 0 ? (
              <div className="card flex items-center gap-3 px-4 py-3 mb-4">
                <p className="text-sm text-muted-foreground"><span className="font-semibold text-foreground">No bookings yet for this day.</span> Members book from the app.</p>
              </div>
            ) : null
          )}
          {loading ? (
             <RowsSkeleton rows={10} cols={5} />
          ) : sheetView === 'grid' ? (
            <div className="space-y-2">
              {timeSlots.length === 0 && (
                <EmptyState title="No tee times set up">Add the first and last tee time under Settings &amp; Configuration.</EmptyState>
              )}
              {timeSlots.map((slot, index) => {
                const players = bookings
                  .filter(b => b.tee_time === slot.time_slot)
                  .flatMap(b => b.casual_tee_time_players)
                return (
                  <div key={index} className="flex items-stretch gap-3">
                    <div className="w-14 shrink-0 font-mono text-sm pt-3 text-text-muted">{slot.time_slot.substring(0, 5)}</div>
                    {slot.is_blocked ? (
                      <div className="flex-1 rounded-lg border border-red-200 bg-red-50 px-3 py-3 text-sm text-red-600">
                        Blocked: {slot.block_reason}
                      </div>
                    ) : (
                      <div className="flex-1 grid gap-2" style={{ gridTemplateColumns: `repeat(${maxPlayers}, minmax(0, 1fr))` }}>
                        {Array.from({ length: maxPlayers }, (_, i) => {
                          const p = players[i]
                          if (!p) {
                            return (
                              <div key={i} className="rounded-lg border border-gray-200 px-2 py-2 text-center text-sm font-medium text-text-muted flex items-center justify-center">
                                Available
                              </div>
                            )
                          }
                          const name = p.custom_name || p.User?.name || 'Unknown'
                          const hcp = playerHandicapText(p)
                          return (
                            <div key={i} className="rounded-lg border border-primary/40 px-2 py-2 text-center text-sm font-semibold text-primary leading-snug">
                              {name}
                              {(hcp || isAway(p) || p.custom_name) && (
                                <div className="text-xs font-medium">
                                  {hcp && `(${hcp}${isAway(p) ? ' AWAY' : ''})`}
                                  {!hcp && isAway(p) && '(AWAY)'}
                                  {p.custom_name && '(GUEST)'}
                                </div>
                              )}
                              {reciprocalOf(p) && <ReciprocalBadge r={reciprocalOf(p)!} compact />}
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="table-responsive-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Time</th>
                    <th>Availability</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {timeSlots.map((slot, index) => {
                    const slotBookings = bookings.filter(b => b.tee_time === slot.time_slot)
                    const players = slotBookings.flatMap(b => b.casual_tee_time_players)
                    const isExpanded = expandedRow === slot.time_slot

                    return (
                      <Fragment key={index}>
                        <tr className={slot.is_blocked ? 'bg-red-50/50 cursor-pointer' : 'cursor-pointer hover:bg-gray-50'}
                            onClick={() => setExpandedRow(isExpanded ? null : slot.time_slot)}>
                          <td className="font-mono font-medium">
                            <div className="flex items-center gap-2">
                              <span className="text-gray-400 text-xs">{isExpanded ? '▼' : '▶'}</span>
                              {slot.time_slot.substring(0, 5)}
                            </div>
                          </td>
                          <td>
                            {slot.is_blocked ? (
                              <span className="text-red-500 font-medium line-through">{maxPlayers} spots</span>
                            ) : (
                              <span className={slot.remaining_capacity === 0 ? "text-text-muted font-medium" : "text-green-600 font-medium"}>
                                {slot.remaining_capacity} of {maxPlayers} spots available
                              </span>
                            )}
                          </td>
                          <td>
                            {slot.is_blocked ? (
                              <span className="badge badge-suspended">Blocked: {slot.block_reason}</span>
                            ) : slot.remaining_capacity === 0 ? (
                              <span className="badge badge-warning">Full</span>
                            ) : (
                              <span className="badge badge-active">Open</span>
                            )}
                          </td>
                          <td>
                            {!slot.is_blocked && (
                              <button onClick={(e) => { e.stopPropagation(); blockTimeSlot(slot.time_slot); }} className="text-sm text-red-500 hover:text-red-700 font-medium">
                                Block Time
                              </button>
                            )}
                          </td>
                        </tr>
                        {isExpanded && players.length === 0 && (
                          <tr className="bg-gray-50/50">
                            <td colSpan={4} className="p-4 border-b border-light text-center text-sm text-text-muted">
                              No bookings for this slot yet.
                            </td>
                          </tr>
                        )}
                        {isExpanded && players.length > 0 && (
                          <tr className="bg-gray-50/50">
                            <td colSpan={4} className="p-4 border-b border-light">
                              <div className="pl-6 space-y-2">
                                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Booked Players</h4>
                                {players.map((p, idx) => {
                                  const memberships = p.User?.player_club_memberships || []
                                  const isMember = memberships.some(m => m.club_id === clubId && m.status === 'active')
                                  const homeClub = memberships.length > 0 ? memberships[0].club_id : 'Unknown'

                                  return (
                                    <div key={idx} className="flex items-center gap-4 p-2 bg-white rounded-lg border border-gray-100 shadow-sm">
                                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">
                                        {idx + 1}
                                      </div>
                                      <div className="flex-1">
                                        <p className="font-medium text-sm text-gray-900">
                                          {p.custom_name ? p.custom_name : (p.User?.name || 'Unknown')}
                                        </p>
                                        {playerHandicapText(p) && (
                                          <p className="text-xs text-gray-500 font-medium">{playerHandicapText(p)}</p>
                                        )}
                                        {!p.custom_name && !isMember && (
                                          <p className="text-xs text-gray-500">Home Club: <span className="font-medium">{reciprocalOf(p)?.homeClub ?? homeClub.replace('-', ' ').toUpperCase()}</span></p>
                                        )}
                                      </div>
                                      <div className="flex items-center gap-2">
                                        {p.custom_name ? (
                                          <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600">Guest</span>
                                        ) : isMember ? (
                                          <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">Member</span>
                                        ) : (
                                          <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">Visitor</span>
                                        )}
                                        {reciprocalOf(p) && <ReciprocalBadge r={reciprocalOf(p)!} />}
                                      </div>
                                    </div>
                                  )
                                })}
                              </div>
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    )
                  })}
                  {timeSlots.length === 0 && (
                    <tr>
                      <td colSpan={4} className="p-0">
                        <EmptyState title="No tee times set up">Add the first and last tee time under Settings &amp; Configuration.</EmptyState>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="max-w-2xl">
          <div className="card p-6">
            <h3 className="text-lg font-bold mb-6">Tee Time Configuration</h3>

            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Handicap tee</label>
                  <select
                    value={handicapTeeId ?? ''}
                    onChange={e => setHandicapTeeId(e.target.value || null)}
                    className="w-full bg-background border rounded-lg px-4 py-2"
                  >
                    <option value="">None (show HI only)</option>
                    {tees.map(t => (
                      <option key={t.id} value={t.id} disabled={t.courseRating == null || t.slopeRating == null}>
                        {t.name}{t.courseRating == null || t.slopeRating == null ? ' (no rating/slope)' : ` (CR ${t.courseRating} / Slope ${t.slopeRating})`}
                      </option>
                    ))}
                  </select>
                  <p className="text-xs text-text-muted mt-1">Used for Course Handicap (CH) on the tee sheet.</p>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Handicap allowance (%)</label>
                  <input
                    type="number" min={1} max={100}
                    value={allowance}
                    onChange={e => setAllowance(Number(e.target.value))}
                    className="w-full bg-background border rounded-lg px-4 py-2"
                  />
                  <p className="text-xs text-text-muted mt-1">Playing Handicap (PH) = CH × allowance. 95% for individual stroke play and stableford.</p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Tee Interval (Minutes)</label>
                <input 
                  type="number" 
                  value={interval} 
                  onChange={e => setInterval(Number(e.target.value))}
                  className="w-full bg-background border rounded-lg px-4 py-2"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">First Tee Time</label>
                  <input 
                    type="time" 
                    step="60"
                    value={firstTime.substring(0,5)} 
                    onChange={e => setFirstTime(e.target.value + ':00')}
                    className="w-full bg-background border rounded-lg px-4 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Last Tee Time</label>
                  <input 
                    type="time" 
                    step="60"
                    value={lastTime.substring(0,5)} 
                    onChange={e => setLastTime(e.target.value + ':00')}
                    className="w-full bg-background border rounded-lg px-4 py-2"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Max Players per Group</label>
                <input 
                  type="number" 
                  max={4}
                  min={1}
                  value={maxPlayers} 
                  onChange={e => setMaxPlayers(Number(e.target.value))}
                  className="w-full bg-background border rounded-lg px-4 py-2"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Advance Booking Days</label>
                <input 
                  type="number" 
                  value={advanceDays} 
                  onChange={e => setAdvanceDays(Number(e.target.value))}
                  className="w-full bg-background border rounded-lg px-4 py-2"
                />
                <p className="text-xs text-text-muted mt-1">How many days in advance players can book.</p>
              </div>

              <div className="pt-4 border-t">
                <button 
                  onClick={saveSettings} 
                  disabled={savingSettings}
                  className="btn-primary w-full justify-center"
                >
                  {savingSettings ? 'Saving...' : 'Save Settings'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      </>
      )}
    </div>
  )
}
