import { isMenuPdfPath, isPdf } from './file-checks'

/** What adding a menu needs from outside, so it can be tested without Supabase. */
export interface MenuPdfDeps {
  /** The signed-in user's id, or null. */
  userId: () => Promise<string | null>
  /** Whether the user is an active admin of the club. */
  administers: (userId: string, clubId: string) => Promise<boolean>
  /** The first bytes of the stored file, or null if there is no such file. */
  readStart: (path: string) => Promise<Uint8Array | null>
  /** Deletes the stored file. */
  remove: (path: string) => Promise<void>
  /** Lists the menu for the club's members. */
  addMenu: (menu: { clubId: string; path: string; name: string }) => Promise<void>
}

const reply = (body: Record<string, unknown>, status = 200) => Response.json(body, { status })

/**
 * POST /api/club/menu-pdf, body: { club, path, name }.
 *
 * A menu is too big to pass through this server (Vercel stops at 4.5 MB), so
 * the browser puts it in storage and then asks for it to be added here. The
 * stored file is read back: only a real PDF is listed, anything else is
 * deleted. Storage has no UPDATE policy, so it can't be swapped afterwards.
 */
export async function handleMenuPdf(req: Request, deps: MenuPdfDeps): Promise<Response> {
  try {
    const userId = await deps.userId()
    if (!userId) return reply({ error: 'Unauthorized' }, 401)
    // JSON also makes the browser ask first (CORS preflight) from other sites.
    if (!req.headers.get('content-type')?.startsWith('application/json')) return reply({ error: 'Send JSON' }, 415)

    const body = await req.json().catch(() => null)
    const clubId = typeof body?.club === 'string' ? body.club : ''
    const path = typeof body?.path === 'string' ? body.path : ''
    const name = typeof body?.name === 'string' ? body.name.trim().slice(0, 120) : ''
    if (!clubId || !(await deps.administers(userId, clubId))) return reply({ error: 'Unauthorized' }, 403)
    if (!isMenuPdfPath(path, clubId)) return reply({ error: 'Unknown file' }, 400)

    const start = await deps.readStart(path)
    if (!start) return reply({ error: 'Unknown file' }, 404)
    if (!isPdf(start)) {
      await deps.remove(path)
      return reply({ error: 'That file isn’t a PDF.' }, 415)
    }
    await deps.addMenu({ clubId, path, name: name || 'Menu' })
    return reply({ ok: true })
  } catch (err) {
    console.error('menu pdf failed', err)
    return reply({ error: 'Couldn’t add the menu. Try again.' }, 500)
  }
}
