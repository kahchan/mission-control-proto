import assert from 'node:assert/strict'
import { test } from 'node:test'
import { friendReducer, guardStep, initialFriend, isFriendState, seededFriend } from './state.ts'
import type { FriendAction, FriendState } from './state.ts'

const start = initialFriend('Tom|Priya', '2026-12-30')
const run = (state: FriendState, ...actions: FriendAction[]) => actions.reduce(friendReducer, state)
const text = (q: 1 | 2, value: string): FriendAction => ({ type: 'answer', q, answer: { kind: 'text', text: value } })

test('consent starts empty and send needs a choice', () => {
  assert.equal(start.use, null)
  assert.equal(start.credit, null)
  const answered = run(start, text(1, 'story'))
  assert.equal(run(answered, { type: 'send' }).status, 'open')
  assert.equal(run(answered, { type: 'setUse', use: 'air' }, { type: 'send' }).status, 'open')
  const chosen = run(answered, { type: 'setUse', use: 'air' }, { type: 'setCredit', credit: 'friend' })
  assert.equal(run(chosen, { type: 'send' }).status, 'sent')
  assert.equal(run(answered, { type: 'setUse', use: 'background' }, { type: 'send' }).status, 'sent')
})

test('send needs answer 1', () => {
  const state = run(start, text(2, 'two'), { type: 'setUse', use: 'background' }, { type: 'send' })
  assert.equal(state.status, 'open')
})

test('keeps both answers, and blank text is no answer', () => {
  const both = run(start, text(1, 'one'), text(2, 'two'))
  assert.deepEqual(Object.keys(both.answers), ['1', '2'])
  assert.deepEqual(Object.keys(run(both, text(1, '  \n')).answers), ['2'])
})

test('only question 2 can be skipped', () => {
  const skip = (q: 1 | 2): FriendAction => ({ type: 'answer', q, answer: { kind: 'skipped' } })
  assert.deepEqual(run(start, skip(1)).answers, {})
  assert.deepEqual(run(start, skip(2)).answers[2], { kind: 'skipped' })
})

test('withdraw and decline clear the answers', () => {
  const answered = run(start, text(1, 'one'), text(2, 'two'))
  assert.deepEqual(run(answered, { type: 'withdraw' }).answers, {})
  assert.deepEqual(run(answered, { type: 'decline' }).answers, {})
  assert.equal(run(answered, { type: 'withdraw' }, { type: 'reopen' }).status, 'open')
  assert.equal(Object.keys(answered.answers).length, 2)
})

const answered = run(start, text(1, 'one'), text(2, 'two'))
const sentBackground = run(answered, { type: 'setUse', use: 'background' }, { type: 'send' })

test('guardStep: withdrawn and declined cannot go back into the flow', () => {
  for (const step of ['message', 'welcome', 'q1', 'q2', 'use', 'thanks'] as const) {
    assert.equal(guardStep(run(answered, { type: 'withdraw' }), step), 'withdrawn')
    assert.equal(guardStep(run(answered, { type: 'decline' }), step), 'declined')
  }
})

test('guardStep: later steps need the earlier answers', () => {
  for (const step of ['q2', 'use', 'thanks'] as const) assert.equal(guardStep(start, step), 'q1')
  const first = run(start, text(1, 'one'))
  assert.equal(guardStep(first, 'q2'), 'q2')
  assert.equal(guardStep(first, 'use'), 'q2')
  assert.equal(guardStep(first, 'thanks'), 'q2')
  assert.equal(guardStep(answered, 'use'), 'use')
  const skipped = run(first, { type: 'answer', q: 2, answer: { kind: 'skipped' } })
  assert.equal(guardStep(skipped, 'use'), 'use')
  assert.equal(guardStep(start, 'welcome'), 'welcome')
})

test('guardStep: thanks needs a sent state that could still be sent', () => {
  assert.equal(guardStep(answered, 'thanks'), 'use')
  assert.equal(guardStep(sentBackground, 'thanks'), 'thanks')
  assert.equal(guardStep(run(sentBackground, { type: 'setUse', use: 'air' }), 'thanks'), 'use')
  assert.equal(guardStep(run(sentBackground, text(1, '')), 'thanks'), 'q1')
})

const sentAir = run(answered, { type: 'setUse', use: 'air' }, { type: 'setCredit', credit: 'name' }, { type: 'send' })

test('a change after send must be sent again', () => {
  const changed = run(sentAir, { type: 'setUse', use: 'background' })
  assert.equal(guardStep(changed, 'thanks'), 'use')
  const resent = run(changed, { type: 'send' })
  assert.equal(guardStep(resent, 'thanks'), 'thanks')
  assert.equal(guardStep(run(resent, { type: 'setUse', use: 'air' }), 'thanks'), 'use')
  assert.equal(guardStep(run(sentAir, { type: 'setCredit', credit: 'friend' }), 'thanks'), 'use')
  assert.equal(guardStep(run(sentAir, text(1, 'another')), 'thanks'), 'use')
})

test('changes never reopen a withdrawn or declined state', () => {
  for (const type of ['withdraw', 'decline'] as const) {
    const closed = run(sentAir, { type })
    assert.equal(run(closed, { type: 'setUse', use: 'air' }).status, closed.status)
    assert.equal(run(closed, text(1, 'late')).status, closed.status)
  }
})

test('seeded states are valid and consistent', () => {
  for (const at of ['message', 'welcome', 'q1', 'q2', 'use', 'thanks', 'withdrawn', 'declined'] as const) {
    const state = seededFriend('k', '2026-12-30', at)
    assert.equal(state.step, at)
    assert.equal(guardStep(state, state.step), at)
    assert.ok(isFriendState(JSON.parse(JSON.stringify(state))))
  }
  assert.deepEqual(seededFriend('k', 't', 'nope'), initialFriend('k', 't'))
  assert.deepEqual(seededFriend('k', 't', null), initialFriend('k', 't'))
})

test('isFriendState rejects bad data', () => {
  for (const raw of [null, {}, { ...start, v: 2 }, { ...start, step: 'x' }, { ...start, answers: { 1: { kind: 'skipped' } } }]) {
    assert.equal(isFriendState(raw), false)
  }
})

test('refusing or withdrawing also clears consent', () => {
  const sent = seededFriend('k', '2026-12-30', 'thanks')
  for (const type of ['withdraw', 'decline'] as const) {
    const after = friendReducer(sent, { type })
    assert.equal(after.use, null)
    assert.equal(after.credit, null)
    assert.deepEqual(after.answers, {})
  }
})

test('a friend who said no or took it back comes back to that', () => {
  for (const ended of ['declined', 'withdrawn'] as const) {
    const state = seededFriend('k', '2026-12-30', ended, null)
    assert.equal(state.step, ended)
    assert.equal(guardStep(state, 'welcome'), ended)
  }
})

test('a friend who comes back sees what was sent, not an empty form', () => {
  const sent = { answers: { 1: { kind: 'voice', ms: 4000 } as const }, use: 'air' as const, credit: 'friend' as const }
  const state = seededFriend('k', '2026-12-30', null, sent)
  assert.equal(state.step, 'message')
  assert.equal(state.status, 'sent')
  assert.deepEqual(state.answers, { 1: { kind: 'voice', ms: 4000 }, 2: { kind: 'skipped' } })
  assert.equal(guardStep(state, 'thanks'), 'thanks')
  assert.ok(isFriendState(JSON.parse(JSON.stringify(state))))
})
