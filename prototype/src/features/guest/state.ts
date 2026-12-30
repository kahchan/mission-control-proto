import type { Answer, GuestSent, Person, QuestionNumber } from '../../lib/model.ts'

const STEPS = [
  'message',
  'basics',
  'q1',
  'q2',
  'q3',
  'q4',
  'q5',
  'away',
  'people',
  'thanks',
  'pack',
] as const
const QUESTIONS = [1, 2, 3, 4, 5] as const

export type GuestStep = (typeof STEPS)[number]

export type Account = 'kettle' | 'posts'

/** The number of each account among the research sources. */
const SOURCE: Record<Account, number> = { kettle: 1, posts: 5 }

export type GuestState = {
  v: 1
  link: string
  today: string
  step: GuestStep
  name: string
  intro: string
  accounts: Record<Account, boolean>
  answers: Partial<Record<QuestionNumber, Answer>>
  offLimits: string
  people: Person[]
  /** A person who is not added yet. Kept here, so that a phone's Back does not lose it. */
  adding: Person | null
  /** What the host has. Null until the first send. */
  sent: GuestSent | null
}

export type GuestAction =
  | { type: 'goTo'; step: GuestStep }
  | { type: 'setName'; name: string }
  | { type: 'setIntro'; intro: string }
  | { type: 'setAccount'; account: Account; mine: boolean }
  | { type: 'answer'; q: QuestionNumber; answer: Answer }
  | { type: 'setOffLimits'; text: string }
  | { type: 'setAdding'; person: Person | null }
  | { type: 'addPerson'; person: Person; index?: number }
  | { type: 'removePerson'; token: string }
  | { type: 'send' }
  | { type: 'load'; state: GuestState }

/** What the host's episode already says about the guest. */
type Basics = { name: string; intro: string }

export function initialGuest(link: string, today: string, basics: Basics): GuestState {
  return {
    v: 1,
    link,
    today,
    step: 'message',
    name: basics.name,
    intro: basics.intro,
    accounts: { kettle: true, posts: true },
    answers: {},
    offLimits: '',
    people: [],
    adding: null,
    sent: null,
  }
}

/** The state as it would be sent. A question with no answer counts as skipped. */
export function toSend(state: GuestState): GuestSent {
  const answers: GuestSent['answers'] = {}
  for (const q of QUESTIONS) {
    const answer = state.answers[q]
    if (answer?.kind === 'voice') answers[q] = { kind: 'voice', ms: answer.ms }
    if (answer?.kind === 'text') answers[q] = { kind: 'text', text: answer.text.trim() }
  }
  return {
    name: state.name.trim(),
    intro: state.intro.trim(),
    answers,
    offLimits: state.offLimits.trim(),
    people: state.people.map(({ token, name, role, contact }) => ({ token, name, role, contact })),
    notMine: (Object.keys(SOURCE) as Account[])
      .filter((account) => !state.accounts[account])
      .map((account) => SOURCE[account]),
  }
}

// Key order must not count, because a stored copy can come from another writer.
function same(a: unknown, b: unknown): boolean {
  if (a === b) return true
  if (typeof a !== 'object' || typeof b !== 'object' || !a || !b) return false
  const keys = Object.keys(a)
  return (
    keys.length === Object.keys(b).length &&
    keys.every((k) => same((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]))
  )
}

export function hasChanges(state: GuestState): boolean {
  return state.sent !== null && !same(toSend(state), state.sent)
}

function withoutAnswer(state: GuestState, q: QuestionNumber): GuestState {
  const answers = { ...state.answers }
  delete answers[q]
  return { ...state, answers }
}

export function guestReducer(state: GuestState, action: GuestAction): GuestState {
  switch (action.type) {
    case 'goTo':
      return { ...state, step: action.step }
    case 'setName':
      return { ...state, name: action.name }
    case 'setIntro':
      return { ...state, intro: action.intro }
    case 'setAccount':
      return { ...state, accounts: { ...state.accounts, [action.account]: action.mine } }
    case 'answer': {
      const { q, answer } = action
      if (answer.kind === 'text' && !answer.text.trim()) return withoutAnswer(state, q)
      return { ...state, answers: { ...state.answers, [q]: answer } }
    }
    case 'setOffLimits':
      return { ...state, offLimits: action.text }
    case 'setAdding':
      return { ...state, adding: action.person }
    case 'addPerson': {
      const { person, index = state.people.length } = action
      if (state.people.some((p) => p.token === person.token)) return state
      return { ...state, people: state.people.toSpliced(index, 0, person) }
    }
    case 'removePerson':
      return { ...state, people: state.people.filter((p) => p.token !== action.token) }
    case 'send':
      return state.name.trim() ? { ...state, sent: toSend(state) } : state
    case 'load':
      return action.state
  }
}

export function guardStep(state: GuestState, step: GuestStep): GuestStep {
  if (step === 'message' || step === 'basics') return step
  // After a send, every step is open, for a change.
  if (state.sent) return step === 'thanks' && !state.name.trim() ? 'basics' : step
  if (!state.name.trim()) return 'basics'
  const target = step === 'thanks' || step === 'pack' ? 'people' : step
  const before = STEPS.indexOf(target)
  const missing = QUESTIONS.find((q) => STEPS.indexOf(`q${q}`) < before && !state.answers[q])
  return missing ? `q${missing}` : target
}

/** The state for a guest who opens the link again after sending. */
function returningGuest(link: string, today: string, sent: GuestSent): GuestState {
  const answers = { ...sent.answers }
  for (const q of QUESTIONS) answers[q] ??= { kind: 'skipped' }
  return {
    ...initialGuest(link, today, sent),
    accounts: {
      kettle: !sent.notMine.includes(SOURCE.kettle),
      posts: !sent.notMine.includes(SOURCE.posts),
    },
    answers,
    offLimits: sent.offLimits,
    people: sent.people,
    sent,
  }
}

const SEED_ANSWERS: Record<QuestionNumber, Answer> = {
  1: { kind: 'text', text: 'A person I did not know asked if they could pay for it.' },
  2: { kind: 'text', text: 'We lost our biggest customer on a Friday.' },
  3: { kind: 'text', text: 'That I had a plan. I had a list, and most of it was wrong.' },
  4: { kind: 'skipped' },
  5: { kind: 'text', text: 'My first boss. She said, “Stop asking me, and show me.”' },
}

const SEED_PERSON: Person = {
  token: 'seedpers',
  name: 'Alex Reid',
  role: 'Old colleague',
  contact: 'alex@reid.example',
}

export function seededGuest(
  link: string,
  today: string,
  at: string | null,
  basics: Basics,
  sent: GuestSent | null = null,
): GuestState {
  const step = STEPS.find((s) => s === at)
  if (!step) return sent ? returningGuest(link, today, sent) : initialGuest(link, today, basics)

  const index = STEPS.indexOf(step)
  const answers: GuestState['answers'] = {}
  for (const q of QUESTIONS) {
    if (STEPS.indexOf(`q${q}`) < index) answers[q] = { ...SEED_ANSWERS[q] }
  }
  const state: GuestState = {
    ...initialGuest(link, today, basics),
    step,
    answers,
    offLimits: index > STEPS.indexOf('away') ? 'The first co-founder who left.' : '',
    people: index > STEPS.indexOf('people') ? [{ ...SEED_PERSON }] : [],
  }
  return index > STEPS.indexOf('people') ? { ...state, sent: toSend(state) } : state
}

function isObject(raw: unknown): raw is Record<string, unknown> {
  return typeof raw === 'object' && raw !== null && !Array.isArray(raw)
}

function isAnswers(raw: unknown): boolean {
  if (!isObject(raw)) return false
  return Object.entries(raw).every(([q, a]) => {
    if (!QUESTIONS.some((n) => String(n) === q) || !isObject(a)) return false
    if (a.kind === 'voice') return typeof a.ms === 'number'
    if (a.kind === 'text') return typeof a.text === 'string'
    return a.kind === 'skipped'
  })
}

function isPeople(raw: unknown): boolean {
  return (
    Array.isArray(raw) &&
    raw.every(
      (p) =>
        isObject(p) && [p.token, p.name, p.role, p.contact].every((v) => typeof v === 'string'),
    )
  )
}

function isContent(raw: Record<string, unknown>): boolean {
  return (
    [raw.name, raw.intro, raw.offLimits].every((v) => typeof v === 'string') &&
    isAnswers(raw.answers) &&
    isPeople(raw.people)
  )
}

export function isGuestState(raw: unknown): raw is GuestState {
  if (!isObject(raw) || !isObject(raw.accounts)) return false
  return (
    raw.v === 1 &&
    typeof raw.link === 'string' &&
    typeof raw.today === 'string' &&
    STEPS.some((s) => s === raw.step) &&
    [raw.accounts.kettle, raw.accounts.posts].every((v) => typeof v === 'boolean') &&
    isContent(raw) &&
    (raw.adding === null || isPeople([raw.adding])) &&
    (raw.sent === null ||
      (isObject(raw.sent) && isContent(raw.sent) && Array.isArray(raw.sent.notMine)))
  )
}
