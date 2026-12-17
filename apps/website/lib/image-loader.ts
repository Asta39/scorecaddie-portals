'use client'

import { withBase } from './base-path'

/**
 * next/image loader for the static export (images.loaderFile in next.config.ts). There is no image
 * server on GitHub Pages, so it serves the file from public/ as is, under the base path. The width
 * query does nothing on a static host; it only keeps each srcset entry distinct, as Next expects.
 */
export default function imageLoader({ src, width }: { src: string; width: number; quality?: number }): string {
  return `${withBase(src)}?w=${width}`
}
