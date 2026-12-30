import type { Mode, QuestionNumber, Show } from './model.ts'

export const SAMPLE_SHOW: Show = {
  name: 'The Long Runway',
  host: 'Mara Ellison',
  studio: '14 Marion Street, Te Aro, Wellington',
  art: null,
}

export const friendQuestions = (guest: string) =>
  ({
    1: `What is a story about ${guest} that ${guest} would never tell?`,
    2: `When did you first see what ${guest} is really like?`,
  }) as const

export const QUESTION_NUMBERS = [1, 2, 3, 4, 5] as const satisfies readonly QuestionNumber[]

/** `topic` is for lists: the host's answers and the guest's prep pack use the same words. */
export const GUEST_QUESTIONS: Record<QuestionNumber, { ask: string; topic: string }> = {
  1: {
    ask: 'When did you first think, “this might actually work”?',
    topic: 'The first sign that it might work',
  },
  2: { ask: 'Tell us about a time it nearly went wrong.', topic: 'The time it nearly went wrong' },
  3: { ask: 'What do people get wrong about you?', topic: 'What people get wrong about you' },
  4: {
    ask: 'What story do you love to tell, but nobody asks about?',
    topic: 'The story nobody asks about',
  },
  5: {
    ask: 'Who changed your direction? What did they say or do?',
    topic: 'The person who changed your direction',
  },
}

export const EXAMPLE_ANSWER =
  '“Our first customer rang me at six in the morning on a payday. The wages were wrong. I drove to her café and fixed it on her laptop between coffee orders. She did not cancel.”'

/** Said once, at the first recorder. It must be true, so it changes when the host's page can see the answer. */
export function testNote(connected: boolean): string {
  return connected
    ? 'Test version. Your answers stay in this browser, and the host page can show them.'
    : 'Test version. Your answers stay on this device and go when you close the page.'
}

export const MODE_LABEL: Record<Mode, string> = { studio: 'In the studio', online: 'Online' }

/** The host copies these words, and the guest or the friend then sees the same words. */
export function guestMessage(o: { guest: string; host: string; day: string }): string[] {
  return [
    `Hi ${o.guest}. I look forward to our recording on ${o.day}.`,
    'Before then, will you answer five short questions? About ten minutes, and you can talk or type. I also ask for two or three people who know you well, and for anything I should keep away from.',
    o.host,
  ]
}

export function friendMessage(o: {
  friend: string
  guest: string
  host: string
  show: string
  day: string
  /** False when the host thought of this friend, so the guest did not give the name. */
  named: boolean
}): string[] {
  const named = o.named ? ', and gave me your name' : ''
  return [
    `Hi ${o.friend}. ${o.guest} is a guest on my podcast, ${o.show}${named}. We record on ${o.day}.`,
    `Will you tell me one story about ${o.guest}? Two questions, about two minutes. ${o.guest} won’t hear it before the show.`,
    o.host,
  ]
}

/** The sentence that the host says. The guest sees it while writing, and the host doc has it. */
export function introLine(name: string, intro: string): string {
  const words = intro.trim().replace(/\.+$/, '')
  return `My guest today is ${name}, ${words ? `${words}.` : '…'}`
}
