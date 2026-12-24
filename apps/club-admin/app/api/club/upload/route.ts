import { supabaseAdmin } from '@/lib/supabase-admin'
import { handleUpload } from '@/lib/upload/handle-upload'
import { uploadSession } from '@/lib/upload/session'

/**
 * The only way posters and caddie photos reach storage. Club admins have no
 * INSERT policy on those buckets (scorecaddie-app migration
 * 20261219030000_upload_hardening.sql), so every image is checked and
 * re-encoded here, then written with the service role into a club the
 * signed-in user administers.
 */
export async function POST(req: Request) {
  return handleUpload(req, {
    ...uploadSession,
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
