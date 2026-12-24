import { supabaseAdmin } from '@/lib/supabase-admin'
import { handleMenuPdf } from '@/lib/upload/handle-menu-pdf'
import { uploadSession } from '@/lib/upload/session'

/**
 * The only way a menu PDF gets listed: club admins have no INSERT policy on
 * club_menu_documents (scorecaddie-app migration
 * 20261219030000_upload_hardening.sql).
 */
export async function POST(req: Request) {
  const storage = supabaseAdmin.storage.from('menu-pdfs')
  return handleMenuPdf(req, {
    ...uploadSession,
    readStart: async (path) => {
      const res = await fetch(storage.getPublicUrl(path).data.publicUrl, {
        headers: { Range: 'bytes=0-15' },
        cache: 'no-store',
      })
      if (res.status === 400 || res.status === 404) return null // storage answers 400 for a missing file
      if (!res.ok || !res.body) throw new Error(`storage answered ${res.status}`)
      const reader = res.body.getReader()
      const { value } = await reader.read()
      await reader.cancel() // in case it sent the whole file
      return value ?? new Uint8Array()
    },
    remove: async (path) => {
      const { error } = await storage.remove([path])
      if (error) throw error
    },
    addMenu: async ({ clubId, path, name }) => {
      const { count } = await supabaseAdmin
        .from('club_menu_documents')
        .select('id', { count: 'exact', head: true })
        .eq('club_id', clubId)
      const { error } = await supabaseAdmin
        .from('club_menu_documents')
        .insert({ club_id: clubId, name, pdf_path: path, sort_order: count ?? 0 })
      if (error) throw error
    },
  })
}
