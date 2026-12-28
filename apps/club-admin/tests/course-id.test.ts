import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createDemoClient } from '../lib/demo/client'
import { buildDemoDb, DEMO_CLUB } from '../lib/demo/fixtures'
import { courseIdFor } from '../lib/course-id'

test('courseIdFor turns a club id into its course id and leaves a course id alone', async () => {
  const supabase = createDemoClient(buildDemoDb()) as unknown as Parameters<typeof courseIdFor>[0]
  assert.equal(await courseIdFor(supabase, DEMO_CLUB.id), DEMO_CLUB.course_id)
  assert.equal(await courseIdFor(supabase, DEMO_CLUB.course_id), DEMO_CLUB.course_id)
})
