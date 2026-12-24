import { IMAGE_KINDS, imagePath, isImageKind, MAX_IMAGE_BYTES, RejectedFile } from './file-checks'
import { reencodeImage } from './reencode'

/** What the upload needs from outside, so it can be tested without Supabase. */
export interface UploadDeps {
  /** The signed-in user's id, or null. */
  userId: () => Promise<string | null>
  /** Whether the user is an active admin of the club. */
  administers: (userId: string, clubId: string) => Promise<boolean>
  /** Stores a JPEG and returns its public URL. */
  store: (bucket: string, path: string, jpeg: Buffer) => Promise<string>
}

const reply = (body: Record<string, string>, status = 200) => Response.json(body, { status })

/** POST /api/club/upload?kind=poster|caddie-photo&club=<id>, body: the image. */
export async function handleUpload(req: Request, deps: UploadDeps): Promise<Response> {
  try {
    const userId = await deps.userId()
    if (!userId) return reply({ error: 'Unauthorized' }, 401)

    const params = new URL(req.url).searchParams
    const kind = params.get('kind')
    const clubId = params.get('club') ?? ''
    if (!isImageKind(kind)) return reply({ error: 'Unknown upload kind' }, 400)
    if (!clubId || !(await deps.administers(userId, clubId))) return reply({ error: 'Unauthorized' }, 403)

    // Another site can't send this type with the admin's cookies: the browser
    // asks first (CORS preflight), and this route never says yes. What the
    // file really is gets decided from its bytes, below.
    if (req.headers.get('content-type') !== 'image/jpeg') return reply({ error: 'Send a JPEG' }, 415)
    if (Number(req.headers.get('content-length') ?? 0) > MAX_IMAGE_BYTES) {
      return reply({ error: 'That image is too large. Choose a smaller one.' }, 413)
    }

    const jpeg = await reencodeImage(new Uint8Array(await req.arrayBuffer()), kind)
    const url = await deps.store(IMAGE_KINDS[kind].bucket, imagePath(kind, clubId), jpeg)
    return reply({ url })
  } catch (err) {
    if (err instanceof RejectedFile) return reply({ error: err.message }, err.status)
    console.error('club upload failed', err)
    return reply({ error: 'Couldn’t upload the image. Try again.' }, 500)
  }
}
