import { createClient } from '@/lib/supabase'
import { supabaseAdmin } from '@/lib/supabase-admin'
import { handleUpload } from '@/lib/upload/handle-upload'

/**
 * The only way posters and caddie photos reach storage. Club admins have no
 * INSERT policy on those buckets (scorecaddie-app migration
 * 20261219030000_upload_hardening.sql), so every image is checked and
 * re-encoded here, then written with the service role into a club the
 * signed-in user administers.
 */
export async function POST(req: Request) {
  return handleUpload(req, {
    userId: async () => {
      const supabase = await createClient()
      const { data: { user } } = await supabase.auth.getUser()
      return user?.id ?? null
    },
    administers: async (userId, clubId) => {
      const { data, error } = await supabaseAdmin
        .from('club_admins')
        .select('club_id, is_active')
        .eq('user_id', userId)
      if (error) throw error
      return (data ?? []).some((a: { club_id: string; is_active: boolean | null }) =>
        a.club_id === clubId && a.is_active !== false)
    },
    store: async (bucket, path, jpeg) => {
      const storage = supabaseAdmin.storage.from(bucket)
      const { error } = await storage.upload(path, jpeg, {
        contentType: 'image/jpeg',
        upsert: false,
        cacheControl: '31536000', // random names never change content
      })
      if (error) throw error
      return storage.getPublicUrl(path).data.publicUrl
    },
  })
}
