import assert from 'node:assert/strict'
import { test } from 'node:test'
import { SAMPLE, buildHash, parseLink } from './personalLink.ts'

test('reads names, at and panel', () => {
  const link = parseLink('#f=Ana&g=Mary+Ann&at=q1&panel=1')
  assert.equal(link.friend, 'Ana')
  assert.equal(link.guest, 'Mary Ann')
  assert.deepEqual(link.personal, { friend: true, guest: true })
  assert.equal(link.at, 'q1')
  assert.equal(link.panel, true)
})

test('empty link uses the sample cast', () => {
  const link = parseLink('')
  assert.equal(link.friend, SAMPLE.friend)
  assert.equal(link.guest, SAMPLE.guest)
  assert.deepEqual(link.personal, { friend: false, guest: false })
  assert.equal(link.at, null)
})

test('tolerates &amp; and malformed encoding', () => {
  assert.equal(parseLink('#f=Ana&amp;g=Bo').guest, 'Bo')
  for (const hash of ['#f=%', '#f=%E0%A4%A', '#f=%FF%FE&g=%C3']) {
    assert.doesNotThrow(() => parseLink(hash))
  }
})

test('keeps letters of any script and drops the rest', () => {
  assert.equal(parseLink(buildHash({ friend: 'Zoë' })).friend, 'Zoë')
  assert.equal(parseLink(buildHash({ friend: '李' })).friend, '李')
  assert.equal(parseLink(buildHash({ friend: 'Zoe\u0308' })).friend, 'Zoë')
  assert.equal(parseLink(buildHash({ friend: '  <b>Jean-Luc</b>  3 ' })).friend, 'bJean-Lucb')
  assert.equal(parseLink(buildHash({ friend: '123 !' })).personal.friend, false)
})

test('caps at 40 code points without splitting a pair', () => {
  const name = parseLink(buildHash({ friend: '𠮷'.repeat(50) })).friend
  assert.equal(name, '𠮷'.repeat(40))
})

test('buildHash encodes trailing punctuation', () => {
  const hash = buildHash({ friend: "D'(a)*!.", at: 'q1' })
  assert.equal(hash, '#f=D%27%28a%29%2A%21%2E&at=q1')
  assert.equal(buildHash({}), '#')
  assert.doesNotThrow(() => buildHash({ friend: '\uD800' }))
})

test('key follows the names only', () => {
  assert.equal(parseLink('#f=A&g=B').key, parseLink('#g=B&f=A&at=use&panel=1').key)
  assert.notEqual(parseLink('#f=A&g=B').key, parseLink('#f=A&g=C').key)
})

test('a host link carries the show, the day and the token', () => {
  const hash = buildHash({
    guest: 'Ana',
    show: 'Café & Co.',
    host: 'Mara Ellison',
    when: '2027-01-21T10:30',
    mode: 'online',
    token: 'ab12cd34',
  })
  const link = parseLink(hash)
  assert.equal(link.show, 'Café & Co.')
  assert.equal(link.host, 'Mara Ellison')
  assert.equal(link.recordOn, '2027-01-21')
  assert.equal(link.time, '10:30')
  assert.equal(link.mode, 'online')
  assert.equal(link.key, 'ab12cd34')
})

test('ignores a bad day, time, mode or token', () => {
  const link = parseLink('#d=2027-02-31T25:00&m=x&t=<b>')
  assert.deepEqual([link.recordOn, link.time, link.mode, link.token], [null, null, null, null])
})
