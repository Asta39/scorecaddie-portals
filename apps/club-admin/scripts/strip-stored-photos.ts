/**
 * One-off: strips metadata (GPS location included) from the photos already in
 * storage. New uploads are cleaned as they arrive; this cleans the old ones.
 *
 * Dry run (the default) only reports:
 *   NEXT_PUBLIC_SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... npx -y tsx scripts/strip-stored-photos.ts
 * Replace the files, under the same names so every link keeps working:
 *   ... npx -y tsx scripts/strip-stored-photos.ts --apply --backup <empty folder>
 *
 * The backup holds the originals, locations and all. Delete it once the
 * photos look right.
 */
import { mkdir, readdir, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import sharp from 'sharp'

const BUCKETS = ['user_assets', 'caddie-photos', 'club-assets', 'scorecard-images']

async function* files(db: SupabaseClient, bucket: string, folder = ''): AsyncGenerator<string> {
  for (let offset = 0; ; offset += 100) {
    const { data, error } = await db.storage.from(bucket).list(folder, { limit: 100, offset, sortBy: { column: 'name', order: 'asc' } })
    if (error) throw error
    for (const item of data) {
      const path = folder ? `${folder}/${item.name}` : item.name
      if (item.id === null) yield* files(db, bucket, path)
      else yield path
    }
    if (data.length < 100) return
  }
}

async function main() {
  const { NEXT_PUBLIC_SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: key } = process.env
  if (!url || !key) throw new Error('Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY')
  const apply = process.argv.includes('--apply')
  const at = process.argv.indexOf('--backup')
  const backup = at > 0 ? process.argv[at + 1] : undefined
  if (apply) {
    if (!backup) throw new Error('--apply needs --backup <empty folder>')
    await mkdir(backup, { recursive: true })
    if ((await readdir(backup)).length) throw new Error(`${backup} is not empty`)
  }

  const db = createClient(url, key, { auth: { persistSession: false } })
  for (const bucket of BUCKETS) {
    const count = { files: 0, withMetadata: 0, cleaned: 0, unreadable: 0 }
    for await (const path of files(db, bucket)) {
      count.files++
      const { data, error } = await db.storage.from(bucket).download(path)
      if (error) throw error
      const original = Buffer.from(await data.arrayBuffer())
      let clean: Buffer
      let type: string
      try {
        const meta = await sharp(original).metadata()
        if (!meta.exif && !meta.xmp && !meta.iptc) continue
        count.withMetadata++
        if (!apply) continue
        // Same format and size; sharp writes no metadata unless asked to.
        const image = sharp(original).rotate()
        clean = await (meta.format === 'jpeg' ? image.jpeg({ quality: 92 }) : image).toBuffer()
        type = `image/${meta.format}`
      } catch {
        count.unreadable++
        console.warn(`  can't read ${bucket}/${path}, left alone`)
        continue
      }
      const copy = join(backup!, bucket, path)
      await mkdir(dirname(copy), { recursive: true })
      await writeFile(copy, original)
      const { error: failed } = await db.storage.from(bucket).update(path, clean, { contentType: type, upsert: true })
      if (failed) throw failed
      count.cleaned++
    }
    console.log(bucket, count)
  }
  if (!apply) console.log('Dry run: nothing was changed.')
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
