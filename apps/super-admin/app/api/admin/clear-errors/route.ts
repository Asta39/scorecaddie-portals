import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase'
import { chunk, parseClearIds } from '@/lib/error-log'

/**
 * Deletes error reports by id: exactly the ones the page showed, so a report
 * that arrived since is kept. Runs as the signed-in user, not with the
 * service key, so the table's super-admin rule decides.
 */
export async function POST(req: NextRequest) {
  const ids = parseClearIds(await req.json().catch(() => null))
  if (!ids) return NextResponse.json({ error: 'A list of report ids is required' }, { status: 400 })

  const supabase = await createClient()
  for (const part of chunk(ids, 100)) {
    const { error } = await supabase.from('app_errors').delete().in('id', part)
    if (error) {
      console.error('Error reports could not be deleted:', error.message)
      return NextResponse.json({ error: 'The reports could not be deleted' }, { status: 500 })
    }
  }
  return NextResponse.json({ success: true })
}
