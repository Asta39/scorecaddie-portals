import type { createClient } from '@/lib/supabase-client'

type Client = ReturnType<typeof createClient>

/**
 * The golf course behind a competition's club_id.
 *
 * The app's migrations declare competitions.club_id as a "Course" id, and the
 * app reads it that way; the portal writes the club admin's club id (a clubs
 * row). Until the live schema settles which, accept both: a clubs id resolves
 * to that club's course_id, anything else is taken as a course id already.
 */
export async function courseIdFor(supabase: Client, clubOrCourseId: string): Promise<string> {
  const { data } = await supabase
    .from('clubs')
    .select('course_id')
    .eq('id', clubOrCourseId)
    .maybeSingle()
  const courseId = (data as { course_id?: string | null } | null)?.course_id
  return courseId || clubOrCourseId
}
