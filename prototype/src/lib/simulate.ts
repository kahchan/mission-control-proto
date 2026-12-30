import { firstName, findFriend, findGuest, isUnanswered } from './model.ts'
import type { Person, Undated, VisitorAction, Workspace } from './model.ts'
import {
  OPEN_REPLIES,
  PRIYA_INTRO,
  PRIYA_OFF_LIMITS,
  PRIYA_PEOPLE,
  PRIYA_REPLIES,
  storyFor,
} from './sample.ts'

export const OPEN_AFTER_MS = 12_000
export const ANSWER_AFTER_MS = 25_000

type Visit = Undated<VisitorAction>

function waiting(ws: Workspace, token: string) {
  const guest = findGuest(ws, token)
  const found = guest ? undefined : findFriend(ws, token)
  const episode = guest ?? found?.[0]
  const status = guest?.status ?? found?.[1].status
  if (!episode || episode.cancelled || !status || !isUnanswered(status)) return null
  return { episode, friend: found?.[1], status }
}

export function simulatedOpen(ws: Workspace, token: string): Visit | null {
  const link = waiting(ws, token)
  return link && link.status !== 'opened' ? { type: 'opened', token } : null
}

/** Two invented people, one with no contact. Their links come from the guest's link. */
function openPeople(token: string): Person[] {
  const stem = token.slice(0, 7)
  return [
    { token: `${stem}1`, name: 'Alex Reid', role: 'Old colleague', contact: 'alex@reid.example' },
    { token: `${stem}2`, name: 'Kim Moana', role: 'Neighbour', contact: '' },
  ]
}

export function simulatedAnswer(ws: Workspace, token: string): Visit | null {
  const link = waiting(ws, token)
  if (!link) return null
  const { episode, friend } = link
  if (friend) {
    const { replies, use, credit } = storyFor(token, firstName(episode.guest))
    return { type: 'story', token, replies, use: use!, credit }
  }
  const priya = episode.research === 'priya'
  return {
    type: 'intake',
    token,
    guest: episode.guest,
    intro: priya ? PRIYA_INTRO : episode.intro,
    replies: priya ? PRIYA_REPLIES : OPEN_REPLIES,
    offLimits: priya ? PRIYA_OFF_LIMITS : '',
    people: priya ? Object.values(PRIYA_PEOPLE) : openPeople(token),
    notMine: [],
  }
}

/** The people in the test controls who have not answered. */
export function unanswered(ws: Workspace): { token: string; name: string; friend: boolean }[] {
  return ws.episodes
    .filter((e) => !e.cancelled)
    .flatMap((e) => [
      ...(isUnanswered(e.status)
        ? [{ token: e.token, name: firstName(e.guest), friend: false }]
        : []),
      ...e.friends
        .filter((f) => isUnanswered(f.status))
        .map((f) => ({ token: f.token, name: firstName(f.name), friend: true })),
    ])
}
