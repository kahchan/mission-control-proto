import { formatDay } from './dates.ts'

export type Mode = 'studio' | 'online'
export type QuestionNumber = 1 | 2 | 3 | 4 | 5
export type Use = 'air' | 'background'
export type Credit = 'name' | 'friend'

/** An answer while a guest or a friend still works on it. */
export type Answer =
  { kind: 'voice'; ms: number } | { kind: 'text'; text: string } | { kind: 'skipped' }

/** An answer that the host has received. */
export type Reply =
  // `heard` is the words of a sample recording. A real one has only the note that the host writes.
  | { kind: 'voice'; ms: number; take: string | null; heard: string | null; note: string }
  | { kind: 'text'; text: string }

export type Show = {
  name: string
  host: string
  studio: string
  /** A square data URL, or null for the initials. Shows stored before artwork have no field. */
  art: string | null
}

export type GuestStatus = 'unsent' | 'copied' | 'opened' | 'answered'
export type FriendStatus = GuestStatus | 'declined' | 'withdrawn'

export type Friend = {
  token: string
  name: string
  role: string
  contact: string
  addedBy: 'guest' | 'host'
  status: FriendStatus
  at: number
  message: string | null
  replies: Partial<Record<1 | 2, Reply>>
  use: Use | null
  credit: Credit | null
  inDoc: boolean
  segment: string | null
  /** The guest took the name off the list after the link was sent. */
  dropped: boolean
  /** The recording moved after the message went out. */
  outdated?: boolean
}

/** What a guest last sent. It holds the guest's own words only, for a second visit. */
export type GuestSent = {
  name: string
  intro: string
  answers: Partial<Record<QuestionNumber, Answer>>
  offLimits: string
  people: Person[]
  /** Numbers of the research sources that are not the guest's own. */
  notMine: number[]
}

export type FriendSent = {
  answers: Partial<Record<1 | 2, Answer>>
  use: Use
  credit: Credit | null
}

export type Episode = {
  id: string
  token: string
  guest: string
  intro: string
  about: string
  research: string | null
  recordOn: string
  time: string
  mode: Mode
  researchReadyAt: number
  cancelled: boolean
  status: GuestStatus
  at: number
  message: string | null
  replies: Partial<Record<QuestionNumber, Reply>>
  offLimits: string
  friends: Friend[]
  order: string[]
  asks: Record<string, string>
  notMine?: number[]
  /** The recording moved after the message went out. */
  outdated?: boolean
  /** Kept apart from the fields above, which the host can change after the guest sends. */
  sent?: GuestSent
}

export type Workspace = {
  v: 1
  show: Show | null
  episodes: Episode[]
  /** When the host last saw the reply behind each link. */
  seen: Record<string, number>
}

export type Person = { token: string; name: string; role: string; contact: string }

export type HostAction =
  | { type: 'saveShow'; show: Show }
  | { type: 'createEpisode'; episode: Episode }
  | { type: 'moveEpisode'; id: string; recordOn: string; time: string }
  | { type: 'setCancelled'; id: string; cancelled: boolean }
  | { type: 'copied'; token: string; at: number }
  | { type: 'setMessage'; token: string; message: string | null }
  | { type: 'addFriend'; id: string; person: Person; at: number }
  | { type: 'setContact'; token: string; contact: string }
  | { type: 'removeFriend'; token: string }
  | { type: 'restoreFriend'; id: string; friend: Friend; index: number }
  | { type: 'setNote'; token: string; q: QuestionNumber; note: string }
  | { type: 'setInDoc'; token: string; inDoc: boolean }
  | { type: 'setAsk'; id: string; segment: string; ask: string }
  | { type: 'setOrder'; id: string; order: string[] }
  | { type: 'seen'; token: string; at: number }
  | { type: 'load'; workspace: Workspace }

export type VisitorAction =
  | { type: 'opened'; token: string; at: number }
  | {
      type: 'intake'
      token: string
      at: number
      guest: string
      intro: string
      replies: Episode['replies']
      offLimits: string
      people: Person[]
      notMine: number[]
    }
  | {
      type: 'story'
      token: string
      at: number
      replies: Friend['replies']
      use: Use
      credit: Credit | null
    }
  | { type: 'declined'; token: string; at: number }
  | { type: 'reopened'; token: string; at: number }
  | { type: 'withdrawn'; token: string; at: number }

export type Action = HostAction | VisitorAction

/** An action before the store puts the time on it. */
export type Undated<T> = T extends unknown ? Omit<T, 'at'> : never

export const EMPTY: Workspace = { v: 1, show: null, episodes: [], seen: {} }

export function newToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(8))
  return Array.from(bytes, (b) => (b % 36).toString(36)).join('')
}

export function newFriend(person: Person, addedBy: Friend['addedBy'], at: number): Friend {
  return {
    ...person,
    addedBy,
    status: 'unsent',
    at,
    message: null,
    replies: {},
    use: null,
    credit: null,
    inDoc: true,
    segment: null,
    dropped: false,
  }
}

export function newEpisode(
  given: Pick<Episode, 'guest' | 'about' | 'recordOn' | 'time' | 'mode'> & Partial<Episode>,
  at: number,
): Episode {
  return {
    id: newToken(),
    token: newToken(),
    intro: '',
    research: null,
    researchReadyAt: at,
    cancelled: false,
    status: 'unsent',
    at,
    message: null,
    replies: {},
    offLimits: '',
    friends: [],
    order: [],
    asks: {},
    ...given,
  }
}

export function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] ?? ''
}

export function initials(name: string): string {
  const words = name.trim().split(/\s+/)
  const main = words.length > 1 ? words.filter((w) => !/^(the|a|an)$/i.test(w)) : words
  return main
    .slice(0, 2)
    .map((w) => Array.from(w)[0] ?? '')
    .join('')
    .toUpperCase()
}

export function findGuest(ws: Workspace, token: string): Episode | undefined {
  return ws.episodes.find((e) => e.token === token)
}

export function findFriend(ws: Workspace, token: string): [Episode, Friend] | undefined {
  for (const episode of ws.episodes) {
    const friend = episode.friends.find((f) => f.token === token)
    if (friend) return [episode, friend]
  }
}

function onEpisode(ws: Workspace, id: string, change: (e: Episode) => Episode): Workspace {
  return { ...ws, episodes: ws.episodes.map((e) => (e.id === id ? change(e) : e)) }
}

/** Changes the guest or the friend that a link belongs to. A closed or unknown link changes nothing. */
function onLink(
  ws: Workspace,
  token: string,
  guest: (e: Episode) => Episode,
  friend: (f: Friend, e: Episode) => Friend,
): Workspace {
  const change = (e: Episode): Episode => {
    if (e.token === token) return guest(e)
    if (!e.friends.some((f) => f.token === token)) return e
    return { ...e, friends: e.friends.map((f) => (f.token === token ? friend(f, e) : f)) }
  }
  return { ...ws, episodes: ws.episodes.map(change) }
}

const same = <T>(x: T): T => x
const gone = { replies: {}, use: null, credit: null } as const

/**
 * The list is compared with the one that the guest sent before, so that a second send does not
 * undo what the host has changed or removed since.
 */
function mergePeople(friends: Friend[], people: Person[], before: Person[], at: number): Friend[] {
  const kept = friends.flatMap((f): Friend[] => {
    if (f.addedBy === 'host') return [f]
    const person = people.find((p) => p.token === f.token)
    // The host already sent this link, so the guest cannot undo it from here.
    if (!person) return f.status === 'unsent' ? [] : [{ ...f, dropped: true }]
    const old = before.find((p) => p.token === f.token)
    const contact = person.contact && person.contact !== old?.contact ? person.contact : f.contact
    return [{ ...f, ...person, contact, dropped: false }]
  })
  const added = people.filter((p) => ![...friends, ...before].some((f) => f.token === p.token))
  return [...kept, ...added.map((p) => newFriend(p, 'guest', at))]
}

/**
 * A second send keeps what the host has for a recording that is the same: the note, and the words
 * of a sample recording, which has no take.
 */
function keepNotes<Q extends number>(
  before: Partial<Record<Q, Reply>>,
  after: Partial<Record<Q, Reply>>,
): Partial<Record<Q, Reply>> {
  const kept = { ...after }
  for (const key in after) {
    const q = Number(key) as Q
    const [a, b] = [before[q], after[q]]
    if (a?.kind !== 'voice' || b?.kind !== 'voice' || a.ms !== b.ms) continue
    if (a.take === null || a.take === b.take) kept[q] = a
  }
  return kept
}

function withNote<Q extends number>(
  replies: Partial<Record<Q, Reply>>,
  q: Q,
  note: string,
): Partial<Record<Q, Reply>> {
  const reply = replies[q]
  return reply?.kind === 'voice' ? { ...replies, [q]: { ...reply, note } } : replies
}

/** How long the research of a new episode appears to take. */
export const RESEARCH_MS = 6_000

// A typed date can have ordinary spaces where the written one has a no-break space.
const dayPattern = (iso: string) => new RegExp(formatDay(iso).split(/\s+/).join('\\s+'), 'gi')

/** True when a message that the host wrote, and must still send, has no date that a move can change. */
export function hasOwnDate(episode: Episode): boolean {
  return [episode, ...episode.friends].some(
    (p) =>
      isUnanswered(p.status) &&
      p.message !== null &&
      p.message.search(dayPattern(episode.recordOn)) < 0,
  )
}

/** A new date for an episode. A message that the host wrote gets the new day in place of the old. */
function movedEpisode(episode: Episode, recordOn: string, time: string): Episode {
  if (recordOn === episode.recordOn) return { ...episode, time }
  const redate = <T extends Episode | Friend>(p: T): T => ({
    ...p,
    message: p.message?.replace(dayPattern(episode.recordOn), formatDay(recordOn)) ?? null,
    // Also for a no, which the friend can still change.
    ...(['copied', 'opened', 'declined'].includes(p.status) && { outdated: true }),
  })
  return { ...redate(episode), recordOn, time, friends: episode.friends.map(redate) }
}

/** The people who got a message, so their message has the date that it had then. */
export function sentCount(episode: Episode): number {
  return [episode, ...episode.friends].filter(
    (p) => p.status === 'copied' || p.status === 'opened' || p.status === 'answered',
  ).length
}

export function reduce(ws: Workspace, action: Action): Workspace {
  switch (action.type) {
    case 'load':
      return action.workspace
    case 'saveShow':
      return { ...ws, show: action.show }
    case 'createEpisode':
      return { ...ws, episodes: [...ws.episodes, action.episode] }
    case 'moveEpisode':
      return onEpisode(ws, action.id, (e) => movedEpisode(e, action.recordOn, action.time))
    case 'setCancelled':
      return onEpisode(ws, action.id, (e) => ({ ...e, cancelled: action.cancelled }))
    case 'addFriend':
      return onEpisode(ws, action.id, (e) => ({
        ...e,
        friends: [...e.friends, newFriend(action.person, 'host', action.at)],
      }))
    case 'removeFriend':
      return {
        ...ws,
        episodes: ws.episodes.map((e) => ({
          ...e,
          friends: e.friends.filter((f) => f.token !== action.token || f.status !== 'unsent'),
        })),
      }
    case 'restoreFriend':
      return onEpisode(ws, action.id, (e) =>
        e.friends.some((f) => f.token === action.friend.token)
          ? e
          : { ...e, friends: e.friends.toSpliced(action.index, 0, action.friend) },
      )
    case 'setAsk':
      return onEpisode(ws, action.id, (e) => ({
        ...e,
        asks: { ...e.asks, [action.segment]: action.ask },
      }))
    case 'setOrder':
      return onEpisode(ws, action.id, (e) => ({ ...e, order: action.order }))
    case 'seen':
      return { ...ws, seen: { ...ws.seen, [action.token]: action.at } }
    case 'copied': {
      const copy = <T extends Episode | Friend>(p: T): T =>
        p.status === 'unsent'
          ? { ...p, status: 'copied', at: action.at }
          : { ...p, outdated: false }
      return onLink(ws, action.token, copy, copy)
    }
    case 'setMessage':
      return onLink(
        ws,
        action.token,
        (e) => ({ ...e, message: action.message }),
        (f) => ({ ...f, message: action.message }),
      )
    case 'setContact':
      return onLink(ws, action.token, same, (f) => ({ ...f, contact: action.contact }))
    case 'setInDoc':
      return onLink(ws, action.token, same, (f) => ({ ...f, inDoc: action.inDoc }))
    case 'setNote':
      return onLink(
        ws,
        action.token,
        (e) => ({ ...e, replies: withNote(e.replies, action.q, action.note) }),
        (f) => ({ ...f, replies: withNote(f.replies, action.q as 1 | 2, action.note) }),
      )
    case 'opened': {
      const next = { status: 'opened', at: action.at } as const
      return onLink(
        ws,
        action.token,
        (e) => (!e.cancelled && isWaiting(e.status) ? { ...e, ...next } : e),
        (f, e) => (!e.cancelled && isWaiting(f.status) ? { ...f, ...next } : f),
      )
    }
    case 'intake':
      return onLink(
        ws,
        action.token,
        (e) =>
          e.cancelled
            ? e
            : {
                ...e,
                status: 'answered',
                at: action.at,
                guest: action.guest || e.guest,
                intro: action.intro,
                replies: keepNotes(e.replies, action.replies),
                offLimits: action.offLimits,
                friends: mergePeople(e.friends, action.people, e.sent?.people ?? [], action.at),
                notMine: action.notMine,
                sent: {
                  name: action.guest || e.guest,
                  intro: action.intro,
                  answers: toAnswers(action.replies),
                  offLimits: action.offLimits,
                  people: action.people,
                  notMine: action.notMine,
                },
              },
        same,
      )
    case 'story':
      return onLink(ws, action.token, same, (f, e) =>
        e.cancelled
          ? f
          : {
              ...f,
              status: 'answered',
              at: action.at,
              replies: keepNotes(f.replies, action.replies),
              use: action.use,
              credit: action.credit,
            },
      )
    case 'declined':
      return onLink(ws, action.token, same, (f) => ({
        ...f,
        ...gone,
        status: 'declined',
        at: action.at,
      }))
    case 'withdrawn':
      return onLink(ws, action.token, same, (f) => ({
        ...f,
        ...gone,
        status: 'withdrawn',
        at: action.at,
      }))
    case 'reopened':
      return onLink(ws, action.token, same, (f) =>
        f.status === 'declined' ? { ...f, status: 'opened', at: action.at } : f,
      )
  }
}

function isWaiting(status: FriendStatus): boolean {
  return status === 'unsent' || status === 'copied'
}

/** True while a link can still be opened or answered. */
export function isUnanswered(status: FriendStatus): status is 'unsent' | 'copied' | 'opened' {
  return status === 'unsent' || status === 'copied' || status === 'opened'
}

export function linkStatus(ws: Workspace, token: string): FriendStatus | undefined {
  return findGuest(ws, token)?.status ?? findFriend(ws, token)?.[1].status
}

export function isNew(ws: Workspace, link: { token: string; status: FriendStatus; at: number }) {
  return isNews(link.status) && link.at > (ws.seen[link.token] ?? 0)
}

/** A status that the host has to be told about. */
export function isNews(status: FriendStatus): boolean {
  return status === 'answered' || status === 'declined' || status === 'withdrawn'
}

/** Skipped questions are left out, so that a count is the number of real answers. */
export function toReplies<Q extends number>(
  answers: Partial<Record<Q, Answer>>,
  takeKey: (q: Q) => string,
): Partial<Record<Q, Reply>> {
  const replies: Partial<Record<Q, Reply>> = {}
  for (const [key, answer] of Object.entries(answers) as [string, Answer][]) {
    const q = Number(key) as Q
    if (answer.kind === 'text') replies[q] = { kind: 'text', text: answer.text.trim() }
    if (answer.kind === 'voice') {
      replies[q] = { kind: 'voice', ms: answer.ms, take: takeKey(q), heard: null, note: '' }
    }
  }
  return replies
}

/** The other way from `toReplies`. It leaves out the host's notes. */
function toAnswers<Q extends number>(
  replies: Partial<Record<Q, Reply>>,
): Partial<Record<Q, Answer>> {
  const answers: Partial<Record<Q, Answer>> = {}
  for (const [key, reply] of Object.entries(replies) as [string, Reply][]) {
    answers[Number(key) as Q] =
      reply.kind === 'text' ? { kind: 'text', text: reply.text } : { kind: 'voice', ms: reply.ms }
  }
  return answers
}

export function guestSent(e: Episode): GuestSent | null {
  if (e.status !== 'answered') return null
  if (e.sent) return e.sent
  return {
    name: e.guest,
    intro: e.intro,
    answers: toAnswers(e.replies),
    offLimits: e.offLimits,
    // The host can add a contact, and the guest must not see one that the guest did not write.
    // An empty one does not erase it on a second send.
    people: e.friends
      .filter((f) => f.addedBy === 'guest' && !f.dropped)
      .map(({ token, name, role }) => ({ token, name, role, contact: '' })),
    notMine: e.notMine ?? [],
  }
}

export function friendSent(f: Friend): FriendSent | null {
  if (f.status !== 'answered' || !f.use) return null
  return { answers: toAnswers(f.replies), use: f.use, credit: f.credit }
}

export function friendEnded(f: Friend): 'declined' | 'withdrawn' | null {
  return f.status === 'declined' || f.status === 'withdrawn' ? f.status : null
}
