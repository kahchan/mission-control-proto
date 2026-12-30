import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  guardStep,
  guestReducer,
  hasChanges,
  initialGuest,
  isGuestState,
  seededGuest,
} from './state.ts'
import type { GuestAction, GuestState } from './state.ts'
import type { QuestionNumber } from '../../lib/model.ts'

const basics = { name: 'Priya Raman', intro: '' }
const start = initialGuest('k', '2026-12-30', basics)
const run = (state: GuestState, ...actions: GuestAction[]) => actions.reduce(guestReducer, state)
const text = (q: QuestionNumber, value: string): GuestAction => ({
  type: 'answer',
  q,
  answer: { kind: 'text', text: value },
})
const skip = (q: QuestionNumber): GuestAction => ({ type: 'answer', q, answer: { kind: 'skipped' } })
const person = { token: 'p1', name: 'Tom', role: '', contact: '' }
const all = run(start, text(1, 'one'), skip(2), skip(3), skip(4), skip(5))
const sent = run(all, { type: 'send' })

test('guardStep: each question needs the one before, and each can be skipped', () => {
  for (const step of ['q2', 'q5', 'away', 'people', 'thanks', 'pack'] as const) {
    assert.equal(guardStep(start, step), 'q1')
  }
  assert.equal(guardStep(run(start, skip(1)), 'q3'), 'q2')
  assert.equal(guardStep(all, 'people'), 'people')
  assert.equal(guardStep(all, 'thanks'), 'people')
  assert.equal(guardStep(all, 'pack'), 'people')
})

test('guardStep: the name is necessary', () => {
  const unnamed = run(all, { type: 'setName', name: '  ' })
  assert.equal(guardStep(unnamed, 'q1'), 'basics')
  assert.equal(run(unnamed, { type: 'send' }).sent, null)
  assert.equal(guardStep(run(sent, { type: 'setName', name: '' }), 'thanks'), 'basics')
})

test('send keeps what was sent, without skipped or blank answers', () => {
  assert.deepEqual(sent.sent?.answers, { 1: { kind: 'text', text: 'one' } })
  assert.equal(guardStep(sent, 'thanks'), 'thanks')
  assert.equal(guardStep(sent, 'pack'), 'pack')
  assert.equal(hasChanges(sent), false)
  assert.equal(hasChanges(all), false)
})

test('a change shows until it is sent or undone', () => {
  const changes: GuestAction[] = [
    text(1, 'two'),
    skip(1),
    { type: 'setIntro', intro: 'founder' },
    { type: 'setOffLimits', text: 'x' },
    { type: 'addPerson', person },
  ]
  for (const change of changes) assert.equal(hasChanges(run(sent, change)), true, change.type)
  assert.equal(hasChanges(run(sent, text(1, 'two'), text(1, 'one '))), false)
  assert.equal(hasChanges(run(sent, text(1, 'two'), { type: 'send' })), false)
})

test('an account that is not the guest’s own is part of what is sent', () => {
  const off = run(sent, { type: 'setAccount', account: 'kettle', mine: false })
  assert.equal(hasChanges(off), true)
  assert.deepEqual(run(off, { type: 'send' }).sent?.notMine, [1])
})

test('a person who is not added yet is kept, and is not a change', () => {
  const state = run(sent, { type: 'setAdding', person })
  assert.equal(hasChanges(state), false)
  assert.ok(isGuestState(JSON.parse(JSON.stringify(state))))
})

test('a person is added once, removed, and put back in the same place', () => {
  const other = { ...person, token: 'p2' }
  const two = run(start, { type: 'addPerson', person }, { type: 'addPerson', person: other })
  assert.equal(run(two, { type: 'addPerson', person }), two)
  const one = run(two, { type: 'removePerson', token: 'p1' })
  assert.deepEqual(one.people, [other])
  assert.deepEqual(run(one, { type: 'addPerson', person, index: 0 }).people, [person, other])
})

test('a guest who comes back sees what was sent, not an empty form', () => {
  const own = {
    name: 'Priya Raman',
    intro: 'founder',
    answers: { 2: { kind: 'voice', ms: 4000 } as const },
    offLimits: 'x',
    people: [person],
    notMine: [5],
  }
  const state = seededGuest('k', '2026-12-30', null, basics, own)
  assert.equal(state.step, 'message')
  assert.equal(state.intro, 'founder')
  assert.deepEqual(state.answers[1], { kind: 'skipped' })
  assert.deepEqual(state.answers[2], { kind: 'voice', ms: 4000 })
  assert.deepEqual(state.people, [person])
  assert.deepEqual(state.accounts, { kettle: true, posts: false })
  assert.equal(guardStep(state, 'thanks'), 'thanks')
  assert.equal(hasChanges(state), false)
  assert.ok(isGuestState(JSON.parse(JSON.stringify(state))))
})

test('seeded states are valid and consistent', () => {
  const steps = ['message', 'basics', 'q1', 'q2', 'q5', 'away', 'people', 'thanks', 'pack'] as const
  for (const at of steps) {
    const state = seededGuest('k', '2026-12-30', at, basics)
    assert.equal(state.step, at)
    assert.equal(guardStep(state, at), at)
    assert.ok(isGuestState(JSON.parse(JSON.stringify(state))))
  }
  assert.deepEqual(seededGuest('k', '2026-12-30', 'nope', basics), start)
})

test('isGuestState rejects bad data', () => {
  for (const raw of [
    null,
    {},
    { ...start, v: 2 },
    { ...start, step: 'x' },
    { ...start, answers: { 6: { kind: 'skipped' } } },
    { ...start, people: [{ name: 'x' }] },
    { ...start, sent: {} },
  ]) {
    assert.equal(isGuestState(raw), false)
  }
})
