'use client'

import { EmptyState } from '@/components/empty-state'
import { toast } from '@/components/toast'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase-client'
import { TableSkeleton } from '@/components/ui/table-skeleton'
import { Check, X, Search, Upload, Plus, Download, Trash, UserPlus, Pencil } from 'lucide-react'
import Papa from 'papaparse'
import { getCurrentUser, getCurrentAdminRow } from '@/lib/current-admin'
import { usePaged, Pager } from '@/components/ui/pager'
import { fetchAll } from '@/lib/fetch-all'
import { MEMBERSHIP_TYPES, MEMBERSHIP_TYPE_LABEL, formatDay, inGoodStanding, parseMembershipType, parsePaidUntil } from '@/lib/reciprocal'

/** A CSV cell by any of its usual header spellings ("Paid until", "paid_until", "PAID UNTIL"). */
function cell(row: Record<string, string>, ...names: string[]): string | undefined {
  const norm = (h: string) => h.toLowerCase().replace(/[\s_-]+/g, '')
  const wanted = new Set(names.map(norm))
  const key = Object.keys(row).find(k => wanted.has(norm(k)))
  return key ? row[key] : undefined
}

type Member = {
  id: string
  player_id: string
  status: 'pending' | 'active' | 'rejected'
  joined_at: string
  membership_type: string | null
  renewal_date: string | null
  user_profiles: {
    name: string
    email: string
    handicap: number
  } | null
}

type MembershipRow = Omit<Member, 'user_profiles'> & {
  user_profiles: { name: string; handicap: number } | null
}

type UploadError = { email?: string; error: string }

type RosterMember = {
  id: string
  email: string
  full_name: string
  membership_number: string
  handicap_index: number
  role: 'player' | 'coach'
  status: string
  uploaded_at: string
}

export default function MembersPage() {
  const supabase = createClient()
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState<'roster' | 'app'>('roster')
  const [clubId, setClubId] = useState<string | null>(null)
  
  // App Members State
  const [members, setMembers] = useState<Member[]>([])
  
  // Roster State
  const [roster, setRoster] = useState<RosterMember[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [isUploading, setIsUploading] = useState(false)
  const [uploadStats, setUploadStats] = useState<{ success: number; failed: number; errors: UploadError[]; paidUntil: { set: number; notInApp: number; unreadable: string[] }; membershipType: { set: number; unreadable: string[] } } | null>(null)
  const [editing, setEditing] = useState<Member | null>(null)

  // Modals state
  const [showAddModal, setShowAddModal] = useState(false)
  const [addRole, setAddRole] = useState<'player' | 'coach'>('player')
  const [formData, setFormData] = useState({
    email: '',
    full_name: '',
    membership_number: '',
    handicap_index: ''
  })

  const fetchAppMembers = async (cId: string) => {
    const { data } = await fetchAll((from, to) => supabase
      .from('player_club_memberships')
      .select('id, player_id, status, joined_at, membership_type, renewal_date, user_profiles:User!player_club_memberships_player_id_fkey(name, handicap:handicapIndex)')
      .eq('club_id', cId)
      .order('joined_at', { ascending: false })
      .order('id')
      .range(from, to))

    if (data) {
      // Emails are private on User; club admins get their own members'
      // emails through club_member_emails.
      const { data: emails } = await supabase.rpc('club_member_emails', { p_club_id: cId })
      const emailOf = new Map<string, string | null>(
        (emails ?? []).map((e: { player_id: string; email: string | null }) => [e.player_id, e.email]),
      )
      setMembers((data as unknown as MembershipRow[]).map(m => ({
        ...m,
        user_profiles: m.user_profiles ? { ...m.user_profiles, email: emailOf.get(String(m.player_id)) ?? null } : m.user_profiles,
      })) as Member[])
    }
  }

  const fetchRoster = async (cId: string) => {
    setLoading(true)
    const { data } = await fetchAll((from, to) => supabase
      .from('club_member_roster')
      .select('*')
      .eq('club_id', cId)
      .order('uploaded_at', { ascending: false })
      .order('id')
      .range(from, to))

    if (data) {
      setRoster(data as RosterMember[])
    }
    setLoading(false)
  }

  useEffect(() => {
    const loadClubAndData = async () => {
      const user = await getCurrentUser()
      if (user) {
        const { data: admin } = await getCurrentAdminRow()
        
        if (admin?.club_id) {
          setClubId(admin.club_id)
          fetchRoster(admin.club_id)
          fetchAppMembers(admin.club_id)
        } else {
          setLoading(false)
        }
      }
    }
    loadClubAndData()
  }, [])

  // ==== Roster Handlers ====
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file || !clubId) return

    setIsUploading(true)
    setUploadStats(null)

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        const rows = results.data as Record<string, string>[]
        let successCount = 0
        const errors: UploadError[] = []

        // Paid until and membership type go on the member's app membership
        // (renewal_date, membership_type), which the reciprocal checks read.
        // The roster table has no column for either, so rows for people not
        // in the app yet are counted and reported.
        const paidUntilByEmail = new Map<string, string>()
        const typeByEmail = new Map<string, string>()
        const unreadable: string[] = []
        const unreadableType: string[] = []
        for (const row of rows) {
          const mail = (row['Email'] || row['email'])?.toLowerCase().trim()
          if (!mail) continue
          const raw = cell(row, 'paid_until', 'paid until', 'paiduntil', 'renewal_date')
          if (raw != null && raw.trim() !== '') {
            const parsed = parsePaidUntil(raw)
            if (parsed) paidUntilByEmail.set(mail, parsed)
            else unreadable.push(`${mail}: “${raw}”`)
          }
          const rawType = cell(row, 'membership_type', 'membership type', 'membershiptype', 'member type', 'type')
          if (rawType != null && rawType.trim() !== '') {
            const parsed = parseMembershipType(rawType)
            if (parsed) typeByEmail.set(mail, parsed)
            else unreadableType.push(`${mail}: “${rawType}”`)
          }
        }

        const toInsert = rows.map((row) => {
          const hcStr = row['Handicap'] || row['handicap_index'] || '0'
          return {
            club_id: clubId,
            email: (row['Email'] || row['email'])?.toLowerCase().trim(),
            full_name: row['Name'] || row['full_name'] || 'Unknown',
            membership_number: row['Member ID'] || row['membership_number'] || null,
            handicap_index: parseFloat(hcStr) || 0,
            role: 'player'
          }
        }).filter(r => r.email)

        // Upsert in chunks rather than one request per row. If a chunk is
        // rejected, retry its rows one by one so the report still names
        // exactly which emails failed and why.
        const CHUNK = 500
        for (let i = 0; i < toInsert.length; i += CHUNK) {
          const chunk = toInsert.slice(i, i + CHUNK)
          const { error: chunkError } = await supabase
            .from('club_member_roster')
            .upsert(chunk, { onConflict: 'club_id, email' })

          if (!chunkError) {
            successCount += chunk.length
            continue
          }

          for (const row of chunk) {
            const { error } = await supabase
              .from('club_member_roster')
              .upsert(row, { onConflict: 'club_id, email' })
            if (error) {
              errors.push({ email: row.email, error: error.message })
            } else {
              successCount++
            }
          }
        }

        // One update per distinct value, so a 600-member roster is a handful
        // of requests, not 600.
        const membershipByEmail = new Map(
          members.filter(m => m.user_profiles?.email).map(m => [m.user_profiles!.email.toLowerCase(), m]),
        )
        const notInAppEmails = new Set<string>()
        const applyToMembers = async (
          byEmail: Map<string, string>,
          column: 'renewal_date' | 'membership_type',
          describe: (value: string, count: number) => string,
        ) => {
          const idsByValue = new Map<string, string[]>()
          for (const [mail, value] of byEmail) {
            const m = membershipByEmail.get(mail)
            if (!m) { notInAppEmails.add(mail); continue }
            idsByValue.set(value, [...(idsByValue.get(value) ?? []), m.id])
          }
          let set = 0
          for (const [value, ids] of idsByValue) {
            const { error } = await supabase.from('player_club_memberships').update({ [column]: value }).in('id', ids)
            if (error) errors.push({ email: describe(value, ids.length), error: error.message })
            else set += ids.length
          }
          return set
        }
        const plural = (n: number) => `${n} member${n === 1 ? '' : 's'}`
        const paidSet = await applyToMembers(paidUntilByEmail, 'renewal_date', (d, n) => `${plural(n)} paid until ${d}`)
        const typeSet = await applyToMembers(typeByEmail, 'membership_type', (t, n) => `${plural(n)} set to ${MEMBERSHIP_TYPE_LABEL[t] ?? t}`)

        setUploadStats({
          success: successCount, failed: errors.length, errors,
          paidUntil: { set: paidSet, notInApp: notInAppEmails.size, unreadable },
          membershipType: { set: typeSet, unreadable: unreadableType },
        })
        setIsUploading(false)
        if (paidSet > 0 || typeSet > 0) fetchAppMembers(clubId)
        fetchRoster(clubId)
        if (event.target) event.target.value = ''
      },
      error: (error) => {
        toast.error('Couldn\'t read the CSV.', error.message)
        setIsUploading(false)
      }
    })
  }

  const handleManualAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!clubId) return

    const { error } = await supabase
      .from('club_member_roster')
      .upsert({
        club_id: clubId,
        email: formData.email.toLowerCase().trim(),
        full_name: formData.full_name,
        membership_number: formData.membership_number || null,
        handicap_index: parseFloat(formData.handicap_index) || 0,
        role: addRole
      }, { onConflict: 'club_id, email' })

    if (error) {
      toast.error('Couldn\'t add the player.', error.message)
    } else {
      setShowAddModal(false)
      setFormData({ email: '', full_name: '', membership_number: '', handicap_index: '' })
      fetchRoster(clubId)
    }
  }

  const handleDeleteRoster = async (id: string) => {
    if (!confirm('Are you sure you want to remove this person from the roster?')) return
    
    const { error } = await supabase
      .from('club_member_roster')
      .delete()
      .eq('id', id)
    
    if (error) {
      toast.error('Couldn\'t remove the player.', error.message)
    } else {
      fetchRoster(clubId!)
    }
  }

  const downloadDemoCSV = () => {
    const csvContent = "data:text/csv;charset=utf-8,Name,Email,Member ID,Handicap,Membership Type,Paid Until\nJohn Doe,john@example.com,M-1234,12.5,Full,2027-03-31\nJane Smith,jane@example.com,M-5678,8.2,Junior,31/03/2027"
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement("a")
    link.setAttribute("href", encodedUri)
    link.setAttribute("download", "roster_template.csv")
    document.body.appendChild(link)
    link.click()
    link.remove()
  }

  // ==== App Member Handlers ====
  const handleUpdateStatus = async (membershipId: string, newStatus: 'active' | 'rejected') => {
    if (!clubId) return
    
    setMembers(prev => prev.map(m => 
      m.id === membershipId ? { ...m, status: newStatus } : m
    ))

    try {
      const { error } = await supabase
        .from('player_club_memberships')
        .update({ status: newStatus })
        .eq('id', membershipId)
      
      if (error) {
        if (error.code === '23505' && newStatus === 'active') {
          const { error: retryError } = await supabase
            .from('player_club_memberships')
            .update({ status: newStatus, is_home_club: false })
            .eq('id', membershipId)
          
          if (retryError) throw retryError
          
          toast.success('Approved as a regular member.', 'They already have a home club elsewhere.')
        } else {
          throw error
        }
      }
    } catch (err) {
      console.error('Error updating status:', err)
      toast.error('Couldn\'t update the member.', (err as { message?: string } | null)?.message)
      fetchAppMembers(clubId)
    }
  }

  // Derived state
  const filteredRoster = roster.filter(m => 
    m.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.email?.toLowerCase().includes(searchQuery.toLowerCase())
  )
  const rosterPlayers = filteredRoster.filter(m => m.role === 'player')
  const rosterCoaches = filteredRoster.filter(m => m.role === 'coach')

  const filteredAppMembers = members.filter(m => 
    m.user_profiles?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.user_profiles?.email?.toLowerCase().includes(searchQuery.toLowerCase())
  )
  const pendingMembers = filteredAppMembers.filter(m => m.status === 'pending')
  const activeMembers = filteredAppMembers.filter(m => m.status === 'active')
  const activePage = usePaged(activeMembers)
  const pendingPage = usePaged(pendingMembers)
  const playersPage = usePaged(rosterPlayers)
  const coachesPage = usePaged(rosterCoaches)

  return (
    <div className="portal-content">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--color-text)' }}>Club Members</h1>
          <p className="text-sm mt-0.5" style={{ color: 'var(--color-text-muted)' }}>
            Manage your authorized roster and active app users.
          </p>
        </div>
        
        {view === 'roster' && (
          <div className="flex flex-wrap items-center gap-3">
            <button 
              onClick={downloadDemoCSV}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-secondary text-secondary-foreground text-sm font-semibold shadow-sm hover:opacity-90 transition-opacity">
              <Download size={16} />
              Template
            </button>

            <label className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--color-primary)] text-black text-sm font-semibold shadow-sm hover:opacity-90 transition-opacity cursor-pointer">
              <Upload size={16} />
              {isUploading ? 'Uploading...' : 'Import CSV'}
              <input 
                type="file" 
                accept=".csv" 
                className="hidden" 
                onChange={handleFileUpload}
                disabled={isUploading}
              />
            </label>

            <button 
              onClick={() => { setAddRole('player'); setShowAddModal(true) }}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-secondary text-secondary-foreground text-sm font-semibold shadow-sm hover:opacity-90 transition-opacity">
              <UserPlus size={16} />
              Add Player
            </button>

            <button 
              onClick={() => { setAddRole('coach'); setShowAddModal(true) }}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-secondary text-secondary-foreground text-sm font-semibold shadow-sm hover:opacity-90 transition-opacity">
              <Plus size={16} />
              Add Coach
            </button>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex border-b mb-6">
        <button
          onClick={() => setView('roster')}
          className={`px-4 py-3 text-sm font-semibold border-b-2 transition-colors ${
            view === 'roster' ? 'border-[var(--color-primary)] text-[var(--color-primary)]' : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          Authorized Roster
        </button>
        <button
          onClick={() => setView('app')}
          className={`px-4 py-3 text-sm font-semibold border-b-2 transition-colors ${
            view === 'app' ? 'border-[var(--color-primary)] text-[var(--color-primary)]' : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          Active App Members
        </button>
      </div>

      <div className="flex items-center gap-3 bg-background border rounded-xl px-4 py-3 mb-6 shadow-sm max-w-md">
        <Search size={18} style={{ color: 'var(--color-light)' }} />
        <input
          type="text"
          placeholder="Search by name or email…"
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          className="w-full bg-transparent border-none outline-none text-sm text-text"
        />
      </div>

      {loading ? (
        <TableSkeleton />
      ) : view === 'roster' ? (
        // ==== ROSTER VIEW ====
        <div className="space-y-8 animate-in fade-in">
          {uploadStats && (
            <div className="card mb-6 p-4">
              <div className="flex items-center gap-4">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-foreground">
                    Imported {uploadStats.success} member{uploadStats.success === 1 ? '' : 's'}.
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {uploadStats.failed > 0
                      ? `${uploadStats.failed} row${uploadStats.failed === 1 ? '' : 's'} skipped. Fix ${uploadStats.failed === 1 ? 'it' : 'them'} in the file and import it again.`
                      : 'Every row went in.'}
                  </p>
                  {(uploadStats.paidUntil.set > 0 || uploadStats.membershipType.set > 0 || uploadStats.paidUntil.notInApp > 0 || uploadStats.paidUntil.unreadable.length > 0 || uploadStats.membershipType.unreadable.length > 0) && (
                    <p className="text-sm text-muted-foreground">
                      {[
                        uploadStats.paidUntil.set > 0 && `Paid until set for ${uploadStats.paidUntil.set} app member${uploadStats.paidUntil.set === 1 ? '' : 's'}.`,
                        uploadStats.membershipType.set > 0 && `Membership type set for ${uploadStats.membershipType.set} app member${uploadStats.membershipType.set === 1 ? '' : 's'}.`,
                        uploadStats.paidUntil.notInApp > 0 && `${uploadStats.paidUntil.notInApp} ${uploadStats.paidUntil.notInApp === 1 ? 'isn’t' : 'aren’t'} in the app yet; import again after they join.`,
                        uploadStats.paidUntil.unreadable.length > 0 && `Couldn’t read the date for ${uploadStats.paidUntil.unreadable.join(', ')}. Use 2027-03-31 or 31/03/2027.`,
                        uploadStats.membershipType.unreadable.length > 0 && `Didn’t recognise the membership type for ${uploadStats.membershipType.unreadable.join(', ')}. Use Full, Social, Junior, Guest or Honorary.`,
                      ].filter(Boolean).join(' ')}
                    </p>
                  )}
                </div>
                <button type="button" onClick={() => setUploadStats(null)} className="btn-secondary text-xs">Dismiss</button>
              </div>
              {uploadStats.failed > 0 && (
                <div className="table-responsive-wrapper mt-3 max-h-48 overflow-y-auto">
                  <table className="data-table">
                    <thead><tr><th>Email</th><th>Problem</th></tr></thead>
                    <tbody>
                      {uploadStats.errors.map((e, i) => (
                        <tr key={i}><td className="text-sm">{e.email || '—'}</td><td className="text-sm text-muted-foreground">{e.error}</td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {rosterCoaches.length > 0 && (
            <div>
              <h2 className="text-lg font-bold mb-4 flex items-center gap-2 text-indigo-700">
                Verified Coaches ({rosterCoaches.length})
              </h2>
              <div className="card">
                <div className="table-responsive-wrapper">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Added On</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {coachesPage.pageItems.map(m => (
                        <tr key={m.id}>
                          <td className="font-semibold">{m.full_name}</td>
                          <td className="text-sm text-muted-foreground">{m.email}</td>
                          <td className="text-sm text-muted-foreground">{new Date(m.uploaded_at).toLocaleDateString()}</td>
                          <td>
                            <button onClick={() => handleDeleteRoster(m.id)} className="text-red-500 hover:text-red-700">
                              <Trash size={16} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <Pager {...coachesPage} />
                </div>
              </div>
            </div>
          )}

          <div>
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2" style={{ color: 'var(--color-text)' }}>
              Players Roster ({rosterPlayers.length})
            </h2>
            <div className="card">
              <div className="table-responsive-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Member ID</th>
                      <th>Handicap</th>
                      <th>Added On</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rosterPlayers.length === 0 ? (
                      <tr><td colSpan={6} className="p-0"><EmptyState title="No players on the roster">Import your members with a CSV, or add them one by one.</EmptyState></td></tr>
                    ) : (
                      playersPage.pageItems.map(m => (
                        <tr key={m.id}>
                          <td className="font-semibold">{m.full_name}</td>
                          <td className="text-sm text-muted-foreground">{m.email}</td>
                          <td className="text-sm font-mono">{m.membership_number || '—'}</td>
                          <td>
                            <span className="badge bg-green-50 text-green-700">
                              {m.handicap_index?.toFixed(1) ?? 'N/A'}
                            </span>
                          </td>
                          <td className="text-sm text-muted-foreground">{new Date(m.uploaded_at).toLocaleDateString()}</td>
                          <td>
                            <button onClick={() => handleDeleteRoster(m.id)} className="text-red-500 hover:text-red-700 p-1">
                              <Trash size={16} />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
                  <Pager {...playersPage} />
              </div>
            </div>
          </div>
        </div>
      ) : (
        // ==== APP MEMBERS VIEW ====
        <div className="space-y-8 animate-in fade-in">
          {pendingMembers.length > 0 && (
            <div>
              <h2 className="text-lg font-bold mb-4 flex items-center gap-2" style={{ color: 'var(--color-text)' }}>
                <span className="w-2 h-2 rounded-full bg-orange-500"></span>
                Waitlisted Requests ({pendingMembers.length})
              </h2>
              <div className="card">
                <div className="table-responsive-wrapper">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Player Name</th>
                        <th>Email</th>
                        <th>Handicap</th>
                        <th>Request Date</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pendingPage.pageItems.map(m => (
                        <tr key={m.id}>
                          <td>
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: 'var(--color-lighter)' }}>
                                <span className="text-sm font-bold" style={{ color: 'var(--color-primary)' }}>
                                  {m.user_profiles?.name?.charAt(0) ?? 'U'}
                                </span>
                              </div>
                              <span className="font-semibold text-sm">{m.user_profiles?.name ?? 'Unknown'}</span>
                            </div>
                          </td>
                          <td className="text-sm text-muted-foreground">{m.user_profiles?.email ?? '—'}</td>
                          <td>
                            <span className="badge bg-green-50 text-green-700">
                              {m.user_profiles?.handicap?.toFixed(1) ?? 'N/A'}
                            </span>
                          </td>
                          <td className="text-sm text-muted-foreground">
                            {new Date(m.joined_at).toLocaleDateString()}
                          </td>
                          <td>
                            <div className="flex items-center gap-2">
                              <button 
                                onClick={() => handleUpdateStatus(m.id, 'active')}
                                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-green-50 text-green-700 hover:bg-green-100 text-sm font-semibold transition-colors">
                                <Check size={14} />
                                Approve
                              </button>
                              <button 
                                onClick={() => handleUpdateStatus(m.id, 'rejected')}
                                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 text-sm font-semibold transition-colors">
                                <X size={14} />
                                Reject
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <Pager {...pendingPage} />
                </div>
              </div>
            </div>
          )}

          <div>
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2" style={{ color: 'var(--color-text)' }}>
              <span className="w-2 h-2 rounded-full bg-green-500"></span>
              Active App Members ({activeMembers.length})
            </h2>
            <div className="card">
              <div className="table-responsive-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Player Name</th>
                      <th>Email</th>
                      <th>Handicap</th>
                      <th>Type</th>
                      <th>Paid until</th>
                      <th>Joined Date</th>
                      <th>Status</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {activeMembers.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="p-0">
                          <EmptyState title="No active members found">Members appear here once they sign in to the app.</EmptyState>
                        </td>
                      </tr>
                    ) : (
                      activePage.pageItems.map(m => (
                        <tr key={m.id}>
                          <td>
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: 'var(--color-lighter)' }}>
                                <span className="text-sm font-bold" style={{ color: 'var(--color-primary)' }}>
                                  {m.user_profiles?.name?.charAt(0) ?? 'U'}
                                </span>
                              </div>
                              <span className="font-semibold text-sm">{m.user_profiles?.name ?? 'Unknown'}</span>
                            </div>
                          </td>
                          <td className="text-sm text-muted-foreground">{m.user_profiles?.email ?? '—'}</td>
                          <td>
                            <span className="badge bg-green-50 text-green-700">
                              {m.user_profiles?.handicap?.toFixed(1) ?? 'N/A'}
                            </span>
                          </td>
                          <td className="text-sm">{m.membership_type ? MEMBERSHIP_TYPE_LABEL[m.membership_type] ?? m.membership_type : '—'}</td>
                          <td className="text-sm whitespace-nowrap">
                            {m.renewal_date ? (
                              <span className={inGoodStanding({ status: m.status, renewal_date: m.renewal_date }) ? '' : 'font-medium text-red-700'}>
                                {formatDay(m.renewal_date)} {new Date(`${m.renewal_date}T00:00:00`).getFullYear()}
                              </span>
                            ) : <span className="text-muted-foreground">Not set</span>}
                          </td>
                          <td className="text-sm text-muted-foreground">
                            {new Date(m.joined_at).toLocaleDateString()}
                          </td>
                          <td>
                            {inGoodStanding({ status: m.status, renewal_date: m.renewal_date })
                              ? <span className="badge badge-active">Active</span>
                              : <span className="badge badge-suspended">Lapsed</span>}
                          </td>
                          <td>
                            <button type="button" onClick={() => setEditing(m)} className="text-muted-foreground hover:text-foreground p-1" aria-label={`Edit ${m.user_profiles?.name ?? 'member'}`}>
                              <Pencil size={15} />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
                  <Pager {...activePage} />
              </div>
            </div>
          </div>
        </div>
      )}

      {editing && (
        <EditMembershipModal
          member={editing}
          onClose={() => setEditing(null)}
          onSaved={(type, date) => {
            setMembers(prev => prev.map(m => (m.id === editing.id ? { ...m, membership_type: type, renewal_date: date } : m)))
            setEditing(null)
          }}
        />
      )}

      {/* Manual Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="bg-background border border-[var(--color-border)] rounded-2xl w-full max-w-md shadow-2xl p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold" style={{ color: 'var(--color-text)' }}>Add {addRole === 'coach' ? 'Coach' : 'Player'}</h2>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-white">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleManualAdd} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>Full Name</label>
                <input required type="text" value={formData.full_name} onChange={e => setFormData({...formData, full_name: e.target.value})} className="w-full bg-transparent border border-[var(--color-border)] rounded-lg p-2.5 text-sm outline-none focus:border-[var(--color-primary)]" style={{ color: 'var(--color-text)' }} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>Email</label>
                <input required type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full bg-transparent border border-[var(--color-border)] rounded-lg p-2.5 text-sm outline-none focus:border-[var(--color-primary)]" style={{ color: 'var(--color-text)' }} />
              </div>
              
              {addRole === 'player' && (
                <>
                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>Membership Number (Optional)</label>
                    <input type="text" value={formData.membership_number} onChange={e => setFormData({...formData, membership_number: e.target.value})} className="w-full bg-transparent border border-[var(--color-border)] rounded-lg p-2.5 text-sm outline-none focus:border-[var(--color-primary)]" style={{ color: 'var(--color-text)' }} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>Handicap Index</label>
                    <input required type="number" step="0.1" value={formData.handicap_index} onChange={e => setFormData({...formData, handicap_index: e.target.value})} className="w-full bg-transparent border border-[var(--color-border)] rounded-lg p-2.5 text-sm outline-none focus:border-[var(--color-primary)]" style={{ color: 'var(--color-text)' }} />
                  </div>
                </>
              )}

              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 font-medium text-sm text-gray-400 hover:text-white">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 bg-[var(--color-primary)] text-black text-sm font-bold rounded-xl shadow hover:opacity-90">
                  Add {addRole === 'coach' ? 'Coach' : 'Player'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  )
}

function EditMembershipModal({ member, onClose, onSaved }: {
  member: Member
  onClose: () => void
  onSaved: (type: string, renewalDate: string | null) => void
}) {
  const [type, setType] = useState(member.membership_type ?? 'full')
  const [date, setDate] = useState(member.renewal_date ?? '')
  const [saving, setSaving] = useState(false)

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const { error } = await createClient()
      .from('player_club_memberships')
      .update({ membership_type: type, renewal_date: date || null })
      .eq('id', member.id)
    setSaving(false)
    if (error) {
      toast.error('Couldn\'t save the membership.', error.message)
      return
    }
    toast.success(`Saved ${member.user_profiles?.name ?? 'the member'}.`, date ? `Paid until ${formatDay(date)} ${date.slice(0, 4)}.` : 'No paid-until date.')
    onSaved(type, date || null)
  }

  return (
    <div className="modal-overlay p-4" onClick={onClose} role="presentation">
      <form onSubmit={save} onClick={e => e.stopPropagation()} className="modal w-full max-w-md rounded-2xl shadow-2xl p-6 space-y-5" role="dialog" aria-modal="true" aria-label="Edit membership">
        <div className="flex justify-between items-start">
          <div>
            <h2 className="text-lg font-semibold text-foreground">{member.user_profiles?.name ?? 'Member'}</h2>
            <p className="text-sm text-muted-foreground">{member.user_profiles?.email ?? ''}</p>
          </div>
          <button type="button" onClick={onClose} className="text-muted-foreground hover:text-foreground" aria-label="Close"><X size={20} /></button>
        </div>
        <label className="block">
          <span className="block text-sm font-medium mb-1">Membership type</span>
          <select className="input" value={type} onChange={e => setType(e.target.value)}>
            {MEMBERSHIP_TYPES.map(t => <option key={t} value={t}>{MEMBERSHIP_TYPE_LABEL[t]}</option>)}
          </select>
        </label>
        <div>
          <label htmlFor="paid-until" className="flex items-center justify-between text-sm font-medium mb-1">
            Paid until
            {date && <button type="button" className="text-xs font-normal text-muted-foreground underline" onClick={() => setDate('')}>Clear</button>}
          </label>
          <input id="paid-until" className="input" type="date" value={date} onChange={e => setDate(e.target.value)} />
          <p className="text-xs text-muted-foreground mt-1.5">
            The last day their subscription covers. Partner clubs check it live when this member asks for a reciprocal pass, and again when they check in there. Leave it empty if your club doesn’t track it.
          </p>
        </div>
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
        </div>
      </form>
    </div>
  )
}
