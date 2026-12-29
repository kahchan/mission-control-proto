import assert from 'node:assert/strict'
import { test } from 'node:test'
import { formatDay, recordingDay, toIsoDay } from './dates.ts'

process.env.TZ = 'Pacific/Auckland'

test('uses the local calendar day', () => {
  assert.equal(toIsoDay(new Date(2026, 0, 5, 0, 30)), '2026-01-05')
  assert.equal(toIsoDay(new Date(2026, 0, 5, 23, 30)), '2026-01-05')
})

test('first Thursday at least 21 days out', () => {
  assert.equal(recordingDay('2026-12-30'), '2027-01-21')
})

test('a Thursday gives the Thursday three weeks later', () => {
  assert.equal(recordingDay('2026-12-31'), '2027-01-21')
  assert.equal(recordingDay('2027-01-01'), '2027-01-28')
})

test('crosses both DST boundaries', () => {
  assert.equal(recordingDay('2026-09-17'), '2026-10-08')
  assert.equal(recordingDay('2027-03-18'), '2027-04-08')
})

test('formats without a comma', () => {
  assert.equal(formatDay('2027-01-21'), 'Thursday 21\u00a0January')
})
