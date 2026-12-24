/** Checks on uploaded files, used in the browser and again on the server. */

export type ImageType = 'jpeg' | 'png' | 'webp' | 'heic'

/** What a club uploads images for, and where each kind is stored. */
export const IMAGE_KINDS = {
  poster: { bucket: 'club-assets', folder: 'posters', maxSide: 2000 },
  'caddie-photo': { bucket: 'caddie-photos', folder: null, maxSide: 1200 },
} as const
export type ImageKind = keyof typeof IMAGE_KINDS

/** The largest photo or poster someone may pick. */
export const MAX_PICKED_IMAGE_BYTES = 25 * 1024 * 1024
/** The largest image the server takes. Vercel refuses bodies over 4.5 MB. */
export const MAX_IMAGE_BYTES = 4 * 1024 * 1024
/** Matches the menu-pdfs bucket's own limit. */
export const MAX_PDF_BYTES = 25 * 1024 * 1024
/** Stops a small file unpacking into gigabytes. */
export const MAX_IMAGE_PIXELS = 60_000_000

export const WRONG_IMAGE_TYPE = 'Choose a JPEG, PNG, WebP or HEIC photo.'

/** A file refused for what it is. The message is safe to show. */
export class RejectedFile extends Error {
  constructor(message: string, readonly status = 415) {
    super(message)
  }
}

const ascii = (b: Uint8Array, from: number, to: number) => String.fromCharCode(...b.subarray(from, to))
const HEIC_BRANDS = ['heic', 'heix', 'hevc', 'hevx', 'heim', 'heis', 'mif1', 'msf1']

/**
 * The image type the bytes really are, or null for anything else (SVG, HTML,
 * PDF, GIF...). The file's name and declared type are never consulted.
 */
export function sniffImageType(b: Uint8Array): ImageType | null {
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpeg'
  if (b.length >= 8 && b[0] === 0x89 && ascii(b, 1, 8) === 'PNG\r\n\x1a\n') return 'png'
  if (b.length >= 12 && ascii(b, 0, 4) === 'RIFF' && ascii(b, 8, 12) === 'WEBP') return 'webp'
  if (b.length >= 12 && ascii(b, 4, 8) === 'ftyp' && HEIC_BRANDS.includes(ascii(b, 8, 12))) return 'heic'
  return null
}

export function isPdf(b: Uint8Array): boolean {
  return b.length >= 5 && ascii(b, 0, 5) === '%PDF-'
}

/** Reads just enough of a picked file to tell what it is. */
export async function firstBytes(file: Blob): Promise<Uint8Array> {
  return new Uint8Array(await file.slice(0, 16).arrayBuffer())
}

export function isImageKind(value: unknown): value is ImageKind {
  return typeof value === 'string' && Object.hasOwn(IMAGE_KINDS, value)
}

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i

/** A random name in the club's own folder. Nothing from the file is used. */
export function imagePath(kind: ImageKind, clubId: string): string {
  if (!UUID.test(clubId)) throw new Error('clubId must be a uuid')
  const { folder } = IMAGE_KINDS[kind]
  return [clubId, folder, `${crypto.randomUUID()}.jpg`].filter(Boolean).join('/')
}

export function menuPdfPath(clubId: string): string {
  if (!UUID.test(clubId)) throw new Error('clubId must be a uuid')
  return `${clubId}/${crypto.randomUUID()}.pdf`
}

/** Whether a path is one menuPdfPath() makes for this club. */
export function isMenuPdfPath(path: string, clubId: string): boolean {
  const [folder, file, ...rest] = path.split('/')
  return UUID.test(clubId) && folder === clubId && rest.length === 0
    && !!file?.endsWith('.pdf') && UUID.test(file.slice(0, -4))
}
