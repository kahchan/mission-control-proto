import assert from 'node:assert/strict'
import { test } from 'node:test'
import { MIN_MS, classifyMicError, hasNoVoice, isBusy, nextState } from './recorderMachine.ts'
import type { RecorderEvent, RecorderState } from './recorderMachine.ts'

function run(state: RecorderState, ...events: RecorderEvent[]): RecorderState {
  return events.reduce(nextState, state)
}

const tap: RecorderEvent = { type: 'tap', supported: true }

test('records and saves', () => {
  assert.equal(run('idle', tap), 'asking')
  assert.equal(run('idle', tap, { type: 'allowed' }), 'recording')
  assert.equal(run('recording', { type: 'stop' }), 'saving')
  assert.equal(run('saving', { type: 'data', bytes: 10, ms: MIN_MS }), 'recorded')
  assert.equal(run('recorded', tap), 'asking')
})

test('empty or short data fails', () => {
  assert.equal(run('saving', { type: 'data', bytes: 0, ms: 5000 }), 'failed')
  assert.equal(run('saving', { type: 'data', bytes: 10, ms: MIN_MS - 1 }), 'failed')
})

test('unsupported and microphone errors', () => {
  assert.equal(run('idle', { type: 'tap', supported: false }), 'unsupported')
  assert.equal(run('asking', { type: 'micError', name: 'NotAllowedError' }), 'blocked')
  assert.equal(run('asking', { type: 'micError', name: 'NotFoundError' }), 'noMic')
  assert.equal(run('asking', { type: 'micError', name: 'AbortError' }), 'failed')
  assert.equal(classifyMicError('SecurityError'), 'blocked')
})

test('cancel returns to idle, but not while saving', () => {
  assert.equal(run('asking', { type: 'cancel' }), 'idle')
  assert.equal(run('recording', { type: 'cancel' }), 'idle')
  assert.equal(run('saving', { type: 'cancel' }), 'saving')
})

test('unknown combinations do nothing', () => {
  assert.equal(run('idle', { type: 'allowed' }), 'idle')
  assert.equal(run('idle', { type: 'stop' }), 'idle')
  assert.equal(run('recording', tap), 'recording')
  assert.equal(run('recorded', { type: 'error' }), 'recorded')
})

test('isBusy and hasNoVoice', () => {
  const all: RecorderState[] = [
    'idle', 'asking', 'recording', 'saving', 'recorded', 'blocked', 'noMic', 'unsupported', 'failed',
  ]
  assert.deepEqual(all.filter(isBusy), ['asking', 'recording', 'saving'])
  assert.deepEqual(all.filter(hasNoVoice), ['blocked', 'noMic', 'unsupported'])
})
