import sharp from 'sharp'
import {
  IMAGE_KINDS, MAX_IMAGE_BYTES, MAX_IMAGE_PIXELS, RejectedFile, sniffImageType, WRONG_IMAGE_TYPE, type ImageKind,
} from './file-checks'

/**
 * Server only. Draws the image afresh as a JPEG, so nothing but the picture is
 * stored: no EXIF or GPS location, and nothing hidden in the file. Throws
 * RejectedFile for anything that isn't a readable image.
 */
export async function reencodeImage(bytes: Uint8Array, kind: ImageKind): Promise<Buffer> {
  if (bytes.length > MAX_IMAGE_BYTES) throw new RejectedFile('That image is too large. Choose a smaller one.', 413)
  // Before sharp sees it: sharp would happily open an SVG or a PDF.
  const type = sniffImageType(bytes)
  if (!type) throw new RejectedFile(WRONG_IMAGE_TYPE)
  // The browser turns HEIC into JPEG where it can (Safari); sharp can't read it.
  if (type === 'heic') throw new RejectedFile('This browser can’t read HEIC photos. Save it as a JPEG and try again.')

  const { maxSide } = IMAGE_KINDS[kind]
  try {
    return await sharp(bytes, { limitInputPixels: MAX_IMAGE_PIXELS })
      .rotate() // upright, before the orientation tag is dropped
      .resize({ width: maxSide, height: maxSide, fit: 'inside', withoutEnlargement: true })
      .flatten({ background: '#ffffff' })
      .jpeg({ quality: 85 })
      .toBuffer() // sharp leaves metadata out unless asked to keep it
  } catch {
    throw new RejectedFile('That image couldn’t be read. Choose another.')
  }
}
