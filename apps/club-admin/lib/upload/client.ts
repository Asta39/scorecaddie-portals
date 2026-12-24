import { getDemoMode } from '@/lib/demo/mode'
import { createClient } from '@/lib/supabase-client'
import {
  firstBytes, IMAGE_KINDS, MAX_IMAGE_BYTES, MAX_PICKED_IMAGE_BYTES, RejectedFile, sniffImageType, WRONG_IMAGE_TYPE,
  type ImageKind,
} from './file-checks'

/**
 * Browser only. Shrinks a picked photo and redraws it as a JPEG, which leaves
 * its metadata (GPS location included) on this computer.
 */
export async function preparePhoto(file: File, maxSide: number): Promise<Blob> {
  if (file.size > MAX_PICKED_IMAGE_BYTES) throw new RejectedFile('That image is too large. Choose one under 25 MB.', 413)
  const type = sniffImageType(await firstBytes(file))
  if (!type) throw new RejectedFile(WRONG_IMAGE_TYPE)

  let bitmap: ImageBitmap
  try {
    bitmap = await createImageBitmap(file)
  } catch {
    throw new RejectedFile(
      type === 'heic'
        ? 'This browser can’t read HEIC photos. Save it as a JPEG and try again.'
        : 'That image couldn’t be read. Choose another.',
    )
  }
  try {
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(bitmap.width * scale))
    canvas.height = Math.max(1, Math.round(bitmap.height * scale))
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new RejectedFile('That image couldn’t be read. Choose another.')
    ctx.fillStyle = '#ffffff' // JPEG has no transparency
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.88))
    if (!blob || blob.size > MAX_IMAGE_BYTES) throw new RejectedFile('That image is too large. Choose a smaller one.', 413)
    return blob
  } finally {
    bitmap.close()
  }
}

/** Uploads a club image through the server and returns its public URL. */
export async function uploadClubImage(kind: ImageKind, clubId: string, file: File): Promise<string> {
  const photo = await preparePhoto(file, IMAGE_KINDS[kind].maxSide)
  // Demo mode has no account to upload to: show the picked file.
  if (process.env.NODE_ENV !== 'production' && getDemoMode()) return URL.createObjectURL(photo)

  const res = await fetch(`/api/club/upload?${new URLSearchParams({ kind, club: clubId })}`, {
    method: 'POST',
    headers: { 'Content-Type': 'image/jpeg' },
    body: photo,
  })
  const reply = await res.json().catch(() => null)
  if (!res.ok || !reply?.url) throw new Error(reply?.error ?? 'Couldn’t upload the image. Try again.')
  return reply.url
}

/** Asks the server to check a menu already in storage and list it for members. */
export async function listMenuPdf(clubId: string, path: string, name: string): Promise<void> {
  // Demo mode has no server to ask: list it in the demo data.
  if (process.env.NODE_ENV !== 'production' && getDemoMode()) {
    await createClient().from('club_menu_documents').insert({ club_id: clubId, name, pdf_path: path, sort_order: 99 })
    return
  }
  const res = await fetch('/api/club/menu-pdf', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ club: clubId, path, name }),
  })
  if (!res.ok) throw new Error((await res.json().catch(() => null))?.error ?? 'Menu upload failed')
}
