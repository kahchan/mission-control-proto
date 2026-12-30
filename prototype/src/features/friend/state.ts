import type { Answer, FriendSent } from '../../lib/model.ts'

const STEPS = ['message', 'welcome', 'q1', 'q2', 'use', 'thanks', 'withdrawn', 'declined'] as const
const STATUSES = ['open', 'sent', 'withdrawn', 'declined'] as const

export type FriendStep = (typeof STEPS)[number]

export type FriendState = {
  v: 1
  link: string
  today: string
  step: FriendStep
  answers: Partial<Record<1 | 2, Answer>>
  use: 'air' | 'background' | null
  credit: 'name' | 'friend' | null
  status: (typeof STATUSES)[number]
}

export type FriendAction =
  | { type: 'goTo'; step: FriendStep }
  | { type: 'answer'; q: 1 | 2; answer: Answer }
  | { type: 'setUse'; use: 'air' | 'background' }
  | { type: 'setCredit'; credit: 'name' | 'friend' }
  | { type: 'send' }
  | { type: 'withdraw' }
  | { type: 'decline' }
  | { type: 'reopen' }
  | { type: 'load'; state: FriendState }

export function initialFriend(link: string, today: string): FriendState {
  return {
    v: 1,
    link,
    today,
    step: 'message',
    answers: {},
    use: null,
    credit: null,
    status: 'open',
  }
}

/** The state for a friend who opens the link again after sending. */
function returningFriend(link: string, today: string, sent: FriendSent): FriendState {
  const answers = { ...sent.answers }
  // A skipped question is not sent, so a missing one was skipped.
  answers[2] ??= { kind: 'skipped' }
  return {
    ...initialFriend(link, today),
    answers,
    use: sent.use,
    credit: sent.credit,
    status: 'sent',
  }
}

function withoutAnswer(state: FriendState, q: 1 | 2): FriendState {
  const answers = { ...state.answers }
  delete answers[q]
  return { ...state, answers }
}

// A change after Send has not been sent, so Send has to be tapped again.
function unsent(state: FriendState): FriendState {
  return state.status === 'sent' ? { ...state, status: 'open' } : state
}

function canSend(state: FriendState): boolean {
  const first = state.answers[1]
  if (!first || first.kind === 'skipped' || !state.use) return false
  return state.use === 'background' || state.credit !== null
}

export function friendReducer(state: FriendState, action: FriendAction): FriendState {
  switch (action.type) {
    case 'goTo':
      return { ...state, step: action.step }
    case 'answer': {
      const { q, answer } = action
      if (answer.kind === 'skipped' && q !== 2) return state
      if (answer.kind === 'text' && !answer.text.trim()) return unsent(withoutAnswer(state, q))
      return unsent({ ...state, answers: { ...state.answers, [q]: answer } })
    }
    case 'setUse':
      return unsent({ ...state, use: action.use })
    case 'setCredit':
      return unsent({ ...state, credit: action.credit })
    case 'send':
      return canSend(state) ? { ...state, status: 'sent' } : state
    case 'withdraw':
      return { ...state, answers: {}, use: null, credit: null, status: 'withdrawn' }
    case 'decline':
      return { ...state, answers: {}, use: null, credit: null, status: 'declined' }
    case 'reopen':
      return { ...state, status: 'open' }
    case 'load':
      return action.state
  }
}

export function guardStep(state: FriendState, step: FriendStep): FriendStep {
  if (state.status === 'withdrawn') return 'withdrawn'
  if (state.status === 'declined') return 'declined'
  const afterFirst = step === 'q2' || step === 'use' || step === 'thanks'
  if (afterFirst && !state.answers[1]) return 'q1'
  if ((step === 'use' || step === 'thanks') && !state.answers[2]) return 'q2'
  if (step === 'thanks' && !(state.status === 'sent' && canSend(state))) return 'use'
  return step
}

const SEED_ANSWERS = {
  1: {
    kind: 'text',
    text: 'The night before the first big deadline, the whole plan was redone at my kitchen table. Not one complaint.',
  },
  2: {
    kind: 'text',
    text: 'When I moved house in the rain. No one had to ask for help to arrive.',
  },
} as const

export function seededFriend(
  link: string,
  today: string,
  at: string | null,
  sent: FriendSent | null = null,
): FriendState {
  const initial = initialFriend(link, today)
  const step = STEPS.find((s) => s === at)
  if (!step) return sent ? returningFriend(link, today, sent) : initial
  const state = { ...initial, step }
  switch (step) {
    case 'q2':
      return { ...state, answers: { 1: { ...SEED_ANSWERS[1] } } }
    case 'use':
      return { ...state, answers: { 1: { ...SEED_ANSWERS[1] }, 2: { ...SEED_ANSWERS[2] } } }
    case 'thanks':
      return {
        ...state,
        answers: { 1: { ...SEED_ANSWERS[1] }, 2: { ...SEED_ANSWERS[2] } },
        use: 'air',
        credit: 'name',
        status: 'sent',
      }
    case 'withdrawn':
    case 'declined':
      return { ...state, status: step }
    default:
      return state
  }
}

function isObject(raw: unknown): raw is Record<string, unknown> {
  return typeof raw === 'object' && raw !== null && !Array.isArray(raw)
}

function isAnswer(raw: unknown, q: string): boolean {
  if (!isObject(raw)) return false
  if (raw.kind === 'voice') return typeof raw.ms === 'number'
  if (raw.kind === 'text') return typeof raw.text === 'string'
  return raw.kind === 'skipped' && q === '2'
}

export function isFriendState(raw: unknown): raw is FriendState {
  if (!isObject(raw) || !isObject(raw.answers)) return false
  return (
    raw.v === 1 &&
    typeof raw.link === 'string' &&
    typeof raw.today === 'string' &&
    STEPS.some((s) => s === raw.step) &&
    STATUSES.some((s) => s === raw.status) &&
    [null, 'air', 'background'].some((u) => u === raw.use) &&
    [null, 'name', 'friend'].some((c) => c === raw.credit) &&
    Object.entries(raw.answers).every(([q, a]) => (q === '1' || q === '2') && isAnswer(a, q))
  )
}
