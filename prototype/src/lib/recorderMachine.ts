export type RecorderState =
  | 'idle'
  | 'asking'
  | 'recording'
  | 'saving'
  | 'recorded'
  | 'blocked'
  | 'noMic'
  | 'unsupported'
  | 'failed'

export type RecorderEvent =
  | { type: 'tap'; supported: boolean }
  | { type: 'allowed' }
  | { type: 'micError'; name: string }
  | { type: 'stop' } // the button, the time limit, leaving, or an interruption
  | { type: 'data'; bytes: number; ms: number }
  | { type: 'error' }
  | { type: 'cancel' }

export const MAX_MS = 180_000
export const MIN_MS = 1_000

export function classifyMicError(name: string): 'blocked' | 'noMic' | 'failed' {
  if (name === 'NotAllowedError' || name === 'SecurityError') return 'blocked'
  if (name === 'NotFoundError' || name === 'OverconstrainedError') return 'noMic'
  return 'failed'
}

export function isBusy(state: RecorderState): boolean {
  return state === 'asking' || state === 'recording' || state === 'saving'
}

export function hasNoVoice(state: RecorderState): boolean {
  return state === 'blocked' || state === 'noMic' || state === 'unsupported'
}

export function nextState(state: RecorderState, event: RecorderEvent): RecorderState {
  switch (event.type) {
    case 'tap':
      if (isBusy(state)) return state
      return event.supported ? 'asking' : 'unsupported'
    case 'allowed':
      return state === 'asking' ? 'recording' : state
    case 'micError':
      return state === 'asking' ? classifyMicError(event.name) : state
    case 'stop':
      return state === 'recording' ? 'saving' : state
    case 'data':
      if (state !== 'saving') return state
      return event.bytes > 0 && event.ms >= MIN_MS ? 'recorded' : 'failed'
    case 'error':
      return isBusy(state) ? 'failed' : state
    case 'cancel':
      return state === 'saving' ? state : 'idle'
  }
}
