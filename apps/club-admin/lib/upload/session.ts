import { createClient } from '@/lib/supabase'
import { supabaseAdmin } from '@/lib/supabase-admin'

/** Server only. Who is asking, and whether they run the club. */
export const uploadSession = {
  userId: async (): Promise<string | null> => {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    return user?.id ?? null
  },
  administers: async (userId: string, clubId: string): Promise<boolean> => {
    const { data, error } = await supabaseAdmin
      .from('club_admins')
      .select('club_id, is_active')
      .eq('user_id', userId)
    if (error) throw error
    return (data ?? []).some((a: { club_id: string; is_active: boolean | null }) =>
      a.club_id === clubId && a.is_active !== false)
  },
}
