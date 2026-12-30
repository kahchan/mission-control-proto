import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buildDoc, isClose, itemLabel } from './hostDoc.ts'
import type { DocItem } from './hostDoc.ts'
import { newEpisode } from './model.ts'

const item = (kind: DocItem['kind'], from: string, anonymous = false): DocItem => ({
  key: 'k',
  kind,
  from,
  anonymous,
  token: 't',
  replies: [],
})

test('a story says whose it is and how it can be used', () => {
  assert.equal(itemLabel(item('surprise', 'Tom')), 'Tom’s story · on air')
  assert.equal(itemLabel(item('surprise', 'Tom', true)), 'Tom’s story · on air, say “a friend”')
  assert.equal(
    itemLabel(item('background', 'Lena')),
    'Lena’s story · background only, do not repeat',
  )
  assert.equal(itemLabel(item('surprise', 'James')), 'James’s story · on air')
  assert.equal(itemLabel(item('answer', 'Priya')), 'Priya')
})

const close = (research: string, offLimits: string, asks: Record<string, string> = {}) => {
  const episode = newEpisode(
    {
      guest: 'A',
      about: '',
      recordOn: '2027-01-21',
      time: '10:00',
      mode: 'studio',
      research,
      offLimits,
      asks,
    },
    0,
  )
  return buildDoc(episode).segments.flatMap((s) => (s.close ? [s.id] : []))
}

test('a question close to what the guest wants to avoid is marked', () => {
  assert.deepEqual(close('owen', 'Why the third school left.'), ['lost'])
  assert.deepEqual(close('priya', 'The first co-founder who left.'), ['people'])
  assert.deepEqual(close('priya', ''), [])
  assert.equal(isClose('', ['']), false)
})

test('the host’s own question is checked too', () => {
  const asks = { start: 'Tell me about your co-founder.' }
  assert.deepEqual(close('priya', 'The first co-founder who left.', asks), ['start', 'people'])
})

test('short words count, and common words do not', () => {
  assert.deepEqual(close('priya', 'The bank.'), ['payday'])
  assert.deepEqual(close('priya', 'My ex.', { start: 'Did your ex help?' }), ['start'])
  assert.deepEqual(close('priya', 'When it started, and what people nearly get wrong.'), [])
})
