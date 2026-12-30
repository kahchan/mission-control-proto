import assert from 'node:assert/strict'
import { test } from 'node:test'
import { checkEpisode, checkRecording, checkShow } from './forms.ts'

const today = '2026-12-30'

test('a show needs its name and the name of the host, in that order', () => {
  assert.deepEqual(Object.keys(checkShow({ name: ' ', host: '' })), ['name', 'host'])
  assert.deepEqual(checkShow({ name: 'A', host: 'B' }), {})
})

test('a recording is today or later', () => {
  const day = (recordOn: string) => checkRecording({ recordOn, time: '10:00' }, today).recordOn
  assert.equal(day('2026-12-29'), 'Choose a day from today.')
  assert.equal(day(''), 'Choose a day from today.')
  assert.equal(day(today), undefined)
  assert.equal(day('2027-01-21'), undefined)
  assert.equal(checkRecording({ recordOn: today, time: '' }, today).time, 'Choose a time.')
})

test('the first wrong field of an episode comes first', () => {
  const problems = checkEpisode({ guest: '', recordOn: '2020-01-01', time: '10:00' }, today)
  assert.deepEqual(Object.keys(problems), ['guest', 'recordOn'])
})
