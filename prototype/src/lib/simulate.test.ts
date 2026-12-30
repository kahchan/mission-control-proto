import assert from 'node:assert/strict'
import { test } from 'node:test'
import { findFriend, findGuest, reduce } from './model.ts'
import type { Workspace } from './model.ts'
import { sampleWorkspace } from './sample.ts'
import { simulatedAnswer, simulatedOpen } from './simulate.ts'

const NOW = 1_000_000
const sample = sampleWorkspace('2026-12-30', NOW)
const apply = (ws: Workspace, action: ReturnType<typeof simulatedAnswer>) =>
  reduce(ws, { ...action!, at: NOW + 1 })

test('a guest answers once, with two people, one with no contact', () => {
  const ws = apply(sample, simulatedAnswer(sample, 'owentull'))
  const owen = findGuest(ws, 'owentull')!
  assert.equal(owen.status, 'answered')
  assert.deepEqual(
    owen.friends.map((f) => Boolean(f.contact)),
    [true, false],
  )
  assert.equal(simulatedAnswer(ws, 'owentull'), null)
  assert.equal(simulatedOpen(ws, 'owentull'), null)
})

test('a friend opens and then answers', () => {
  const ws = apply(sample, simulatedOpen(sample, 'lenarama'))
  assert.equal(findFriend(ws, 'lenarama')![1].status, 'opened')
  assert.equal(simulatedOpen(ws, 'lenarama'), null)
  const done = apply(ws, simulatedAnswer(ws, 'lenarama'))
  assert.equal(findFriend(done, 'lenarama')![1].status, 'answered')
})

test('nobody answers for a closed or unknown link', () => {
  assert.equal(simulatedAnswer(sample, 'colinfry'), null)
  assert.equal(simulatedAnswer(sample, 'nobody00'), null)
  const off = reduce(sample, { type: 'setCancelled', id: 'owen', cancelled: true })
  assert.equal(simulatedOpen(off, 'owentull'), null)
})
