'use client'

import { MascotState } from '@/components/mascot'
import { toast } from '@/components/mascot-toast'
import React, { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase-client'
import { MapPin, UtensilsCrossed, Grid3x3, Plus, Trash2, Pencil, X, Check, FileText, Upload, CalendarCheck } from 'lucide-react'
import { HeaderSkeleton, TabsSkeleton, CardSkeleton } from '@/components/ui/page-skeletons'
import { getCurrentUser, getCurrentAdminRow } from '@/lib/current-admin'
import { firstBytes, isPdf, MAX_PDF_BYTES, menuPdfPath } from '@/lib/upload/file-checks'

type Location = {
  id: string
  name: string
  is_bookable: boolean
  sort_order: number
}

type TableRow = {
  id: string
  location_id: string
  table_number: string
  shape: 'round' | 'rectangular'
  seat_count: number
  is_active: boolean
}

type MenuDocument = {
  id: string
  name: string
  pdf_path: string
  sort_order: number
}

type Reservation = {
  id: string
  player_id: string
  reservation_date: string
  reservation_time: string
  party_size: number
  status: string
  notes: string | null
  club_restaurant_tables: {
    table_number: string
    club_restaurant_locations: { name: string } | null
  } | null
  playerName?: string
}

type MenuItem = {
  id: string
  name: string
  description: string | null
  category: string
  price_kes: number | null
  chef_name: string | null
  is_new: boolean
  is_available: boolean
}

const CATEGORIES = ['starter', 'main', 'dessert', 'drink', 'special']

export default function RestaurantPage() {
  const supabase = createClient()
  const [activeTab, setActiveTab] = useState<'locations' | 'tables' | 'menu' | 'reservations'>('locations')
  const [clubId, setClubId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  const [locations, setLocations] = useState<Location[]>([])
  const [tables, setTables] = useState<TableRow[]>([])
  const [menu, setMenu] = useState<MenuItem[]>([])
  const [menuDocs, setMenuDocs] = useState<MenuDocument[]>([])
  const [reservations, setReservations] = useState<Reservation[]>([])

  useEffect(() => { loadClub() }, [])

  const loadClub = async () => {
    setLoading(true)
    const user = await getCurrentUser()
    if (!user) { setLoading(false); return }
    const { data: admin } = await getCurrentAdminRow()
    if (admin?.club_id) {
      setClubId(admin.club_id)
      await Promise.all([
        fetchLocations(admin.club_id),
        fetchMenu(admin.club_id),
        fetchMenuDocs(admin.club_id),
        fetchReservations(admin.club_id),
      ])
    }
    setLoading(false)
  }

  const fetchLocations = async (cId: string) => {
    const { data } = await supabase
      .from('club_restaurant_locations')
      .select('*')
      .eq('club_id', cId)
      .order('sort_order')
    if (data) {
      setLocations(data)
      fetchTables(data.map(l => l.id))
    }
  }

  const fetchTables = async (locationIds: string[]) => {
    if (locationIds.length === 0) { setTables([]); return }
    const { data } = await supabase
      .from('club_restaurant_tables')
      .select('*')
      .in('location_id', locationIds)
      .order('table_number')
    if (data) setTables(data)
  }

  const fetchMenu = async (cId: string) => {
    const { data } = await supabase
      .from('club_menu_items')
      .select('*')
      .eq('club_id', cId)
      .order('sort_order')
    if (data) setMenu(data)
  }

  const fetchMenuDocs = async (cId: string) => {
    const { data } = await supabase
      .from('club_menu_documents')
      .select('*')
      .eq('club_id', cId)
      .order('sort_order')
    if (data) setMenuDocs(data)
  }

  const fetchReservations = async (cId: string) => {
    const today = new Date().toISOString().split('T')[0]
    const { data, error } = await supabase
      .from('club_restaurant_reservations')
      .select(`
        id, player_id, reservation_date, reservation_time, party_size, status, notes,
        club_restaurant_tables ( table_number, club_restaurant_locations ( name ) )
      `)
      .eq('club_id', cId)
      .gte('reservation_date', today)
      .neq('status', 'cancelled')
      .order('reservation_date')
      .order('reservation_time')
    if (error) console.error('Failed to load reservations:', error)
    if (!data) return

    const playerIds = [...new Set(data.map((r: any) => r.player_id))]
    const { data: players } = playerIds.length
      ? await supabase.from('User').select('id, name').in('id', playerIds)
      : { data: [] as { id: string; name: string }[] }
    const nameById = new Map((players ?? []).map(p => [p.id, p.name]))

    setReservations((data as any[]).map(r => ({ ...r, playerName: nameById.get(r.player_id) ?? 'Unknown' })))
  }

  if (loading) {
    return (
      <div>
        <HeaderSkeleton />
        <TabsSkeleton count={4} />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }, (_, i) => <CardSkeleton key={i} lines={2} />)}
        </div>
      </div>
    )
  }

  if (!clubId) {
    return <div className="card p-8 text-center text-text-muted m-8">No club linked to this account.</div>
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold" style={{ color: 'var(--color-text)' }}>Restaurant</h1>
        <p className="text-sm mt-0.5" style={{ color: 'var(--color-text-muted)' }}>
          Manage dining locations, tables, and menu — synced live to the mobile app
        </p>
      </div>

      <div className="flex border-b border-light mb-6">
        {([
          { key: 'locations', label: 'Locations', icon: MapPin },
          { key: 'tables', label: 'Tables', icon: Grid3x3 },
          { key: 'menu', label: 'Menu', icon: UtensilsCrossed },
          { key: 'reservations', label: 'Reservations', icon: CalendarCheck },
        ] as const).map(t => (
          <button
            key={t.key}
            className={`flex items-center gap-2 px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
              activeTab === t.key
                ? 'border-primary text-primary'
                : 'border-transparent text-text-muted hover:text-text'
            }`}
            onClick={() => setActiveTab(t.key)}
          >
            <t.icon size={16} />
            {t.label}
          </button>
        ))}
      </div>

      {activeTab === 'locations' && (
        <LocationsTab
          clubId={clubId}
          locations={locations}
          onChange={() => fetchLocations(clubId)}
        />
      )}
      {activeTab === 'tables' && (
        <TablesTab
          locations={locations}
          tables={tables}
          onChange={() => fetchTables(locations.map(l => l.id))}
        />
      )}
      {activeTab === 'menu' && (
        <MenuTab
          clubId={clubId}
          menu={menu}
          onChange={() => fetchMenu(clubId)}
          menuDocs={menuDocs}
          onDocsChange={() => fetchMenuDocs(clubId)}
        />
      )}
      {activeTab === 'reservations' && (
        <ReservationsTab
          reservations={reservations}
          onChange={() => fetchReservations(clubId)}
        />
      )}
    </div>
  )
}

function ReservationsTab({ reservations, onChange }: { reservations: Reservation[], onChange: () => void }) {
  const supabase = createClient()

  const cancel = async (id: string) => {
    if (!confirm('Cancel this reservation?')) return
    await supabase.from('club_restaurant_reservations').update({ status: 'cancelled' }).eq('id', id)
    onChange()
  }

  const byDate = new Map<string, Reservation[]>()
  for (const r of reservations) {
    byDate.set(r.reservation_date, [...(byDate.get(r.reservation_date) ?? []), r])
  }

  return (
    <div className="card p-6">
      <p className="text-sm text-text-muted mb-6">Upcoming table reservations across all dining areas.</p>

      {reservations.length === 0 ? (
        <div className="text-center py-10 text-text-muted text-sm">No upcoming reservations.</div>
      ) : (
        <div className="space-y-6">
          {[...byDate.entries()].map(([date, resList]) => (
            <div key={date}>
              <h3 className="text-xs font-semibold uppercase text-text-muted mb-2">
                {new Date(date + 'T00:00:00').toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}
              </h3>
              <div className="space-y-2">
                {resList.map(r => (
                  <div key={r.id} className="flex items-center justify-between p-4 rounded-xl border border-light">
                    <div className="flex items-center gap-4">
                      <div className="text-sm font-mono font-semibold w-16">{r.reservation_time.substring(0, 5)}</div>
                      <div>
                        <div className="font-medium">{r.playerName}</div>
                        <div className="text-xs text-text-muted">
                          {r.club_restaurant_tables?.club_restaurant_locations?.name} · Table {r.club_restaurant_tables?.table_number} · {r.party_size} guests
                        </div>
                      </div>
                    </div>
                    <button onClick={() => cancel(r.id)} className="p-2 rounded-lg hover:bg-red-50 text-red-600">
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function LocationsTab({ clubId, locations, onChange }: { clubId: string, locations: Location[], onChange: () => void }) {
  const supabase = createClient()
  const [isCreating, setIsCreating] = useState(false)
  const [name, setName] = useState('')
  const [isBookable, setIsBookable] = useState(true)

  const create = async () => {
    if (!name.trim()) return
    const { error } = await supabase.from('club_restaurant_locations').insert({
      club_id: clubId,
      name: name.trim(),
      is_bookable: isBookable,
      sort_order: locations.length,
    })
    if (!error) {
      setName('')
      setIsBookable(true)
      setIsCreating(false)
      onChange()
    } else {
      toast.error('Couldn\'t add the location.', 'Check the name and try again.')
    }
  }

  const remove = async (id: string) => {
    if (!confirm('Delete this location? Its tables will also be removed.')) return
    await supabase.from('club_restaurant_locations').delete().eq('id', id)
    onChange()
  }

  const toggleBookable = async (loc: Location) => {
    await supabase.from('club_restaurant_locations').update({ is_bookable: !loc.is_bookable }).eq('id', loc.id)
    onChange()
  }

  return (
    <div className="card p-6">
      <div className="flex justify-between items-center mb-6">
        <p className="text-sm text-text-muted">
          Locations map to physical spaces — dining areas, sports bar, pavilion, board rooms. Mark meeting rooms as not bookable.
        </p>
        {!isCreating && (
          <button
            className="flex items-center gap-1.5 bg-primary text-white rounded-xl px-4 py-2 text-sm font-medium"
            onClick={() => setIsCreating(true)}
          >
            <Plus size={16} /> Add Location
          </button>
        )}
      </div>

      {isCreating && (
        <div className="flex items-center gap-3 mb-4 p-4 rounded-xl border border-light">
          <input
            autoFocus
            placeholder="e.g. Tai Lounge"
            value={name}
            onChange={e => setName(e.target.value)}
            className="flex-1 bg-background border rounded-xl px-4 py-2 outline-none text-sm"
          />
          <label className="flex items-center gap-2 text-sm text-text-muted">
            <input type="checkbox" checked={isBookable} onChange={e => setIsBookable(e.target.checked)} />
            Bookable
          </label>
          <button onClick={create} className="p-2 rounded-lg bg-primary text-white"><Check size={16} /></button>
          <button onClick={() => setIsCreating(false)} className="p-2 rounded-lg border border-light"><X size={16} /></button>
        </div>
      )}

      <div className="space-y-2">
        {locations.map(loc => (
          <div key={loc.id} className="flex items-center justify-between p-4 rounded-xl border border-light">
            <div className="flex items-center gap-3">
              <MapPin size={18} className="text-text-muted" />
              <span className="font-medium">{loc.name}</span>
              <span className={`text-xs px-2 py-0.5 rounded-full ${loc.is_bookable ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                {loc.is_bookable ? 'Bookable' : 'Not bookable'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => toggleBookable(loc)} className="text-xs text-text-muted hover:text-text px-2 py-1">
                Toggle bookable
              </button>
              <button onClick={() => remove(loc.id)} className="p-2 rounded-lg hover:bg-red-50 text-red-600">
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
        {locations.length === 0 && (
          <MascotState title="No locations yet">Add your first one above, like the Terrace or the Sports Bar.</MascotState>
        )}
      </div>
    </div>
  )
}

function TablesTab({ locations, tables, onChange }: { locations: Location[], tables: TableRow[], onChange: () => void }) {
  const supabase = createClient()
  const [selectedLocation, setSelectedLocation] = useState<string>(locations[0]?.id || '')
  const [isCreating, setIsCreating] = useState(false)
  const [tableNumber, setTableNumber] = useState('')
  const [shape, setShape] = useState<'round' | 'rectangular'>('round')
  const [seatCount, setSeatCount] = useState(4)

  useEffect(() => {
    if (!selectedLocation && locations.length > 0) setSelectedLocation(locations[0].id)
  }, [locations])

  const create = async () => {
    if (!selectedLocation || !tableNumber.trim()) return
    const { error } = await supabase.from('club_restaurant_tables').insert({
      location_id: selectedLocation,
      table_number: tableNumber.trim(),
      shape,
      seat_count: seatCount,
    })
    if (!error) {
      setTableNumber('')
      setShape('round')
      setSeatCount(4)
      setIsCreating(false)
      onChange()
    } else {
      toast.error(error.message.includes('duplicate') ? 'That table number is already used here.' : 'Couldn\'t add the table.')
    }
  }

  const remove = async (id: string) => {
    if (!confirm('Delete this table?')) return
    await supabase.from('club_restaurant_tables').delete().eq('id', id)
    onChange()
  }

  const toggleActive = async (t: TableRow) => {
    await supabase.from('club_restaurant_tables').update({ is_active: !t.is_active }).eq('id', t.id)
    onChange()
  }

  if (locations.length === 0) {
    return <div className="card p-8 text-center text-text-muted">Add a location first before creating tables.</div>
  }

  const tablesForLocation = tables.filter(t => t.location_id === selectedLocation)

  return (
    <div className="card p-6">
      <div className="flex justify-between items-center mb-6 gap-4 flex-wrap">
        <select
          value={selectedLocation}
          onChange={e => setSelectedLocation(e.target.value)}
          className="bg-background border rounded-xl px-4 py-2 outline-none text-sm font-medium"
        >
          {locations.map(loc => <option key={loc.id} value={loc.id}>{loc.name}</option>)}
        </select>
        {!isCreating && (
          <button
            className="flex items-center gap-1.5 bg-primary text-white rounded-xl px-4 py-2 text-sm font-medium"
            onClick={() => setIsCreating(true)}
          >
            <Plus size={16} /> Add Table
          </button>
        )}
      </div>

      {isCreating && (
        <div className="flex items-center gap-3 mb-4 p-4 rounded-xl border border-light flex-wrap">
          <input
            autoFocus
            placeholder="Table #"
            value={tableNumber}
            onChange={e => setTableNumber(e.target.value)}
            className="w-28 bg-background border rounded-xl px-4 py-2 outline-none text-sm"
          />
          <select value={shape} onChange={e => setShape(e.target.value as any)} className="bg-background border rounded-xl px-4 py-2 outline-none text-sm">
            <option value="round">Round</option>
            <option value="rectangular">Rectangular</option>
          </select>
          <input
            type="number"
            min={1}
            value={seatCount}
            onChange={e => setSeatCount(parseInt(e.target.value) || 1)}
            className="w-20 bg-background border rounded-xl px-4 py-2 outline-none text-sm"
          />
          <span className="text-sm text-text-muted">seats</span>
          <button onClick={create} className="p-2 rounded-lg bg-primary text-white"><Check size={16} /></button>
          <button onClick={() => setIsCreating(false)} className="p-2 rounded-lg border border-light"><X size={16} /></button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {tablesForLocation.map(t => (
          <div key={t.id} className="flex items-center justify-between p-4 rounded-xl border border-light">
            <div>
              <div className="font-medium">Table {t.table_number}</div>
              <div className="text-xs text-text-muted capitalize">{t.shape} · {t.seat_count} seats</div>
            </div>
            <div className="flex items-center gap-1">
              <button onClick={() => toggleActive(t)} className={`text-xs px-2 py-1 rounded-full ${t.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                {t.is_active ? 'Active' : 'Inactive'}
              </button>
              <button onClick={() => remove(t.id)} className="p-2 rounded-lg hover:bg-red-50 text-red-600">
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
        {tablesForLocation.length === 0 && (
          <MascotState className="col-span-full" title="No tables here yet">Add a table and its seats so members can book it.</MascotState>
        )}
      </div>
    </div>
  )
}

function MenuTab({ clubId, menu, onChange, menuDocs, onDocsChange }: {
  clubId: string
  menu: MenuItem[]
  onChange: () => void
  menuDocs: MenuDocument[]
  onDocsChange: () => void
}) {
  const supabase = createClient()
  const [isCreating, setIsCreating] = useState(false)
  const [form, setForm] = useState({ name: '', description: '', category: 'main', price_kes: '', chef_name: '', is_new: false })
  const [isUploading, setIsUploading] = useState(false)

  const uploadDoc = async (file: File) => {
    // From the file's own bytes: a renamed file can claim any type.
    if (!isPdf(await firstBytes(file))) {
      toast.error('Choose a PDF file.', 'Menus upload as PDFs.')
      return
    }
    if (file.size > MAX_PDF_BYTES) {
      toast.error('That PDF is too large.', 'Choose one under 25 MB.')
      return
    }
    setIsUploading(true)
    try {
      const path = menuPdfPath(clubId)
      const { error: uploadError } = await supabase.storage.from('menu-pdfs').upload(path, file, {
        contentType: 'application/pdf',
      })
      if (uploadError) throw uploadError

      // The server reads the stored file back and lists it only if it's a PDF.
      const res = await fetch('/api/club/menu-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ club: clubId, path, name: file.name.replace(/\.pdf$/i, '') }),
      })
      if (!res.ok) throw new Error((await res.json().catch(() => null))?.error ?? 'Menu upload failed')
      onDocsChange()
    } catch (err) {
      console.error(err)
      toast.error('Couldn\'t upload the menu.', 'Try again, or use a smaller PDF.')
    } finally {
      setIsUploading(false)
    }
  }

  const removeDoc = async (doc: MenuDocument) => {
    if (!confirm(`Delete "${doc.name}"?`)) return
    await supabase.storage.from('menu-pdfs').remove([doc.pdf_path])
    await supabase.from('club_menu_documents').delete().eq('id', doc.id)
    onDocsChange()
  }

  const create = async () => {
    if (!form.name.trim()) return
    const { error } = await supabase.from('club_menu_items').insert({
      club_id: clubId,
      name: form.name.trim(),
      description: form.description.trim() || null,
      category: form.category,
      price_kes: form.price_kes ? parseFloat(form.price_kes) : null,
      chef_name: form.chef_name.trim() || null,
      is_new: form.is_new,
      sort_order: menu.length,
    })
    if (!error) {
      setForm({ name: '', description: '', category: 'main', price_kes: '', chef_name: '', is_new: false })
      setIsCreating(false)
      onChange()
    } else {
      toast.error('Couldn\'t add the dish.', 'Try again.')
    }
  }

  const remove = async (id: string) => {
    if (!confirm('Delete this menu item?')) return
    await supabase.from('club_menu_items').delete().eq('id', id)
    onChange()
  }

  const toggleAvailable = async (item: MenuItem) => {
    await supabase.from('club_menu_items').update({ is_available: !item.is_available }).eq('id', item.id)
    onChange()
  }

  return (
    <div className="space-y-6">
    <div className="card p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="font-medium">Menu PDFs</h3>
          <p className="text-sm text-text-muted">Upload a full menu or wine list as a PDF — players see a preview of the first page and can open the whole document in the app.</p>
        </div>
        <label className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-medium cursor-pointer ${isUploading ? 'bg-gray-200 text-gray-400' : 'bg-primary text-white'}`}>
          <Upload size={16} /> {isUploading ? 'Uploading…' : 'Upload PDF'}
          <input
            type="file"
            accept="application/pdf"
            disabled={isUploading}
            className="hidden"
            onChange={e => {
              const file = e.target.files?.[0]
              if (file) uploadDoc(file)
              e.target.value = ''
            }}
          />
        </label>
      </div>

      <div className="space-y-2">
        {menuDocs.map(doc => (
          <div key={doc.id} className="flex items-center justify-between p-4 rounded-xl border border-light">
            <div className="flex items-center gap-3">
              <FileText size={18} className="text-text-muted" />
              <span className="font-medium">{doc.name}</span>
            </div>
            <button onClick={() => removeDoc(doc)} className="p-2 rounded-lg hover:bg-red-50 text-red-600">
              <Trash2 size={16} />
            </button>
          </div>
        ))}
        {menuDocs.length === 0 && (
          <MascotState size={64} title="No menus uploaded yet" />
        )}
      </div>
    </div>

    <div className="card p-6">
      <div className="flex justify-between items-center mb-6">
        <p className="text-sm text-text-muted">Dishes shown to players in the mobile app's Restaurant tab.</p>
        {!isCreating && (
          <button
            className="flex items-center gap-1.5 bg-primary text-white rounded-xl px-4 py-2 text-sm font-medium"
            onClick={() => setIsCreating(true)}
          >
            <Plus size={16} /> Add Dish
          </button>
        )}
      </div>

      {isCreating && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4 p-4 rounded-xl border border-light">
          <input placeholder="Dish name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
            className="bg-background border rounded-xl px-4 py-2 outline-none text-sm sm:col-span-2" />
          <textarea placeholder="Description" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
            className="bg-background border rounded-xl px-4 py-2 outline-none text-sm sm:col-span-2" rows={2} />
          <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}
            className="bg-background border rounded-xl px-4 py-2 outline-none text-sm capitalize">
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <input placeholder="Price (KES)" type="number" value={form.price_kes} onChange={e => setForm({ ...form, price_kes: e.target.value })}
            className="bg-background border rounded-xl px-4 py-2 outline-none text-sm" />
          <input placeholder="Chef name (optional)" value={form.chef_name} onChange={e => setForm({ ...form, chef_name: e.target.value })}
            className="bg-background border rounded-xl px-4 py-2 outline-none text-sm" />
          <label className="flex items-center gap-2 text-sm text-text-muted">
            <input type="checkbox" checked={form.is_new} onChange={e => setForm({ ...form, is_new: e.target.checked })} />
            Mark as New
          </label>
          <div className="flex gap-2 sm:col-span-2">
            <button onClick={create} className="flex items-center gap-1.5 bg-primary text-white rounded-xl px-4 py-2 text-sm font-medium"><Check size={16} /> Save</button>
            <button onClick={() => setIsCreating(false)} className="flex items-center gap-1.5 border border-light rounded-xl px-4 py-2 text-sm font-medium"><X size={16} /> Cancel</button>
          </div>
        </div>
      )}

      <div className="space-y-2">
        {CATEGORIES.map(cat => {
          const items = menu.filter(m => m.category === cat)
          if (items.length === 0) return null
          return (
            <div key={cat} className="mb-4">
              <h3 className="text-xs font-semibold uppercase text-text-muted mb-2">{cat}</h3>
              <div className="space-y-2">
                {items.map(item => (
                  <div key={item.id} className="flex items-center justify-between p-4 rounded-xl border border-light">
                    <div>
                      <div className="font-medium flex items-center gap-2">
                        {item.name}
                        {item.is_new && <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">New</span>}
                      </div>
                      <div className="text-xs text-text-muted">
                        {item.price_kes ? `KES ${item.price_kes}` : ''}
                        {item.chef_name ? ` · Chef ${item.chef_name}` : ''}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => toggleAvailable(item)} className={`text-xs px-2 py-1 rounded-full ${item.is_available ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                        {item.is_available ? 'Available' : '86\'d'}
                      </button>
                      <button onClick={() => remove(item.id)} className="p-2 rounded-lg hover:bg-red-50 text-red-600">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
        {menu.length === 0 && (
          <MascotState title="No dishes yet">Add your first one above.</MascotState>
        )}
      </div>
    </div>
    </div>
  )
}
