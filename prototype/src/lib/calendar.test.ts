import assert from 'node:assert/strict'
import { test } from 'node:test'
import { calendarFile } from './calendar.ts'

const event = {
  day: '2027-01-21',
  time: '10:00',
  title: 'The Long Runway',
  place: '14 Marion Street, Te Aro, Wellington',
  uid: 'priyaram',
  now: new Date('2026-12-30T01:02:03Z'),
}

test('one hour in local time, with the show and the place', () => {
  const file = calendarFile(event)
  const lines = file.split('\r\n')
  for (const line of [
    'DTSTAMP:20261230T010203Z',
    'DTSTART:20270121T100000',
    'DTEND:20270121T110000',
    'SUMMARY:The Long Runway',
    'LOCATION:14 Marion Street\\, Te Aro\\, Wellington',
  ]) {
    assert.ok(lines.includes(line), line)
  }
  assert.ok(file.endsWith('END:VCALENDAR\r\n'))
})

test('the end can fall on the next day', () => {
  assert.match(
    calendarFile({ ...event, day: '2026-12-31', time: '23:30' }),
    /DTEND:20270101T003000/,
  )
})

test('no place gives no location line', () => {
  assert.doesNotMatch(calendarFile({ ...event, place: null }), /LOCATION/)
})

test('long lines fold at 75 bytes and keep each character whole', () => {
  const title = 'Kōrero '.repeat(30).trim()
  const file = calendarFile({ ...event, title })
  for (const line of file.split('\r\n')) assert.ok(Buffer.byteLength(line) <= 75, line)
  assert.ok(file.replace(/\r\n /g, '').includes(`SUMMARY:${title}`))
})
