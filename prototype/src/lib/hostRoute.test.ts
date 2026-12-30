import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parseRoute, parseSwitches, routeHash } from './hostRoute.ts'

test('an address is read and written', () => {
  const route = { page: null, episode: 'priya', tab: 'friends', friend: 'tomabara' } as const
  assert.equal(routeHash(route), '#e=priya&tab=friends&f=tomabara')
  assert.deepEqual(parseRoute(routeHash(route)), route)
})

test('no episode is the list', () => {
  assert.deepEqual(parseRoute(''), { page: null, episode: null, tab: null, friend: null })
  assert.equal(routeHash({ tab: 'doc' }), '#')
})

test('an unknown tab is no tab', () => {
  assert.equal(parseRoute('#e=priya&tab=money').tab, null)
})

test('at=home goes from the address, and the rest stays', () => {
  assert.deepEqual(parseSwitches('#at=home&panel=1'), {
    home: true,
    panel: true,
    rest: '#panel=1',
  })
  assert.equal(parseSwitches('#e=priya').home, false)
})

test('the pages that are not an episode', () => {
  assert.equal(routeHash({ page: 'new' }), '#page=new')
  assert.equal(parseRoute('#page=settings').page, 'settings')
  assert.equal(parseRoute('#page=money').page, null)
})
