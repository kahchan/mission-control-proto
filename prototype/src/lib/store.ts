import { friendMessage, guestMessage, SAMPLE_SHOW } from './content.ts'
import { formatDay, recordingDay } from './dates.ts'
import {
  EMPTY,
  findFriend,
  findGuest,
  firstName,
  friendEnded,
  friendSent,
  guestSent,
  reduce,
} from './model.ts'
import type {
  Action,
  Episode,
  Friend,
  FriendSent,
  GuestSent,
  HostAction,
  Mode,
  Show,
  Undated,
  VisitorAction,
  Workspace,
} from './model.ts'
import { buildHash } from './personalLink.ts'
import type { LinkInfo } from './personalLink.ts'

/**
 * The one place that keeps shared data. In the real product a server replaces this file, and the
 * two halves become two APIs: the host signs in, and a visitor has only a link.
 */

// The first name of the product. A new one here loses the work of people who have used the page.
const KEY = 'poducer:workspace'

const listeners = new Set<() => void>()
let cached: { raw: string | null; value: Workspace } = { raw: null, value: EMPTY }

function isWorkspace(raw: unknown): raw is Workspace {
  const w = raw as Workspace | null
  return w?.v === 1 && Array.isArray(w.episodes) && typeof w.seen === 'object' && w.seen !== null
}

// Read again each time, because another page can have written since.
function read(): Workspace {
  let raw: string | null
  try {
    raw = localStorage.getItem(KEY)
  } catch {
    return cached.value
  }
  if (raw === cached.raw) return cached.value
  let value = EMPTY
  try {
    const parsed: unknown = JSON.parse(raw ?? 'null')
    if (isWorkspace(parsed)) value = parsed
  } catch {
    // Data that cannot be read is the same as no data.
  }
  cached = { raw, value }
  return value
}

/** False when the change is on this page only, and a refresh loses it. */
function write(action: Action): boolean {
  // A new set of data starts with nobody playing anybody.
  if (action.type === 'load') clearClaims()
  const value = reduce(read(), action)
  const raw = JSON.stringify(value)
  let stored = true
  try {
    localStorage.setItem(KEY, raw)
    cached = { raw, value }
  } catch {
    // Private mode or full storage: this page still works, but the others do not see the change.
    cached = { raw: cached.raw, value }
    stored = false
  }
  listeners.forEach((l) => l())
  return stored
}

/** Calls back after a change on this page or on another page of this browser. */
export function subscribe(listener: () => void): () => void {
  const onStorage = (event: StorageEvent) => {
    if (event.key === KEY || event.key === null) listener()
  }
  listeners.add(listener)
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

// ── Who plays whom ──────────────────────────────────────────────────────

const CLAIMS = 'poducer:claimed'

function claims(): string[] {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(CLAIMS) ?? '[]')
    return Array.isArray(raw) ? raw : []
  } catch {
    return []
  }
}

/** A guest or friend page says that a person plays this link, so the host page does not. */
export function claim(token: string): void {
  const all = claims()
  if (all.includes(token)) return
  try {
    localStorage.setItem(CLAIMS, JSON.stringify([...all, token]))
  } catch {
    // Without storage the two pages share nothing, so there is nothing to claim.
  }
}

export function isClaimed(token: string): boolean {
  return claims().includes(token)
}

function clearClaims(): void {
  try {
    localStorage.removeItem(CLAIMS)
  } catch {
    // Nothing is stored.
  }
}

// ── Host ────────────────────────────────────────────────────────────────

export const hostStore = { get: read, dispatch: write as (action: HostAction) => boolean }

const when = (e: Episode) => `${e.recordOn}T${e.time}`

function pageUrl(page: 'guest' | 'friend', hash: string): string {
  return new URL(`../${page}/${hash}`, location.href.replace(/[?#].*$/, '')).href
}

export function guestLink(show: Show, e: Episode): string {
  return pageUrl(
    'guest',
    buildHash({
      guest: firstName(e.guest),
      show: show.name,
      host: show.host,
      when: when(e),
      mode: e.mode,
      token: e.token,
    }),
  )
}

export function friendLink(
  show: Show,
  e: Episode,
  friend: { name: string; token: string },
): string {
  return pageUrl(
    'friend',
    buildHash({
      friend: firstName(friend.name),
      guest: firstName(e.guest),
      show: show.name,
      host: show.host,
      when: when(e),
      token: friend.token,
    }),
  )
}

export function guestWords(show: Show, e: Episode): string[] {
  if (e.message) return paragraphs(e.message)
  return guestMessage({
    guest: firstName(e.guest),
    host: firstName(show.host),
    day: formatDay(e.recordOn),
  })
}

export function friendWords(
  show: Show,
  e: Episode,
  friend: Pick<Friend, 'name' | 'message' | 'addedBy'>,
): string[] {
  if (friend.message) return paragraphs(friend.message)
  return friendMessage({
    friend: firstName(friend.name),
    guest: firstName(e.guest),
    host: firstName(show.host),
    show: show.name,
    day: formatDay(e.recordOn),
    named: friend.addedBy === 'guest',
  })
}

function paragraphs(text: string): string[] {
  return text.split(/\n+/).flatMap((p) => p.trim() || [])
}

// ── Guest and friend ────────────────────────────────────────────────────

/**
 * What a visitor may know. It has no field for a friend's story, a friend's status or the host's
 * notes, so a guest's page cannot show them by mistake.
 */
type Invite = {
  /** False when this browser has no episode for the link. The page then works alone. */
  connected: boolean
  cancelled: boolean
  show: Show
  recordOn: string
  time: string
  words: string[]
}

export type GuestInvite = Invite & {
  guest: string
  fullName: string
  intro: string
  mode: Mode
  research: string | null
  sent: GuestSent | null
}

export type FriendInvite = Invite & {
  friend: string
  guest: string
  sent: FriendSent | null
  /** Set when this friend said no or took the story back. */
  ended: 'declined' | 'withdrawn' | null
}

function showFrom(link: LinkInfo): Show {
  if (!link.show && !link.host) return SAMPLE_SHOW
  return {
    name: link.show ?? SAMPLE_SHOW.name,
    host: link.host ?? SAMPLE_SHOW.host,
    studio: '',
    art: null,
  }
}

export function guestInvite(link: LinkInfo, today: string): GuestInvite {
  const ws = read()
  const episode = link.token ? findGuest(ws, link.token) : undefined
  if (episode) {
    const show = ws.show ?? SAMPLE_SHOW
    return {
      connected: true,
      cancelled: episode.cancelled,
      show,
      recordOn: episode.recordOn,
      time: episode.time,
      words: guestWords(show, episode),
      guest: firstName(episode.guest),
      fullName: episode.guest,
      intro: episode.intro,
      mode: episode.mode,
      research: episode.research,
      sent: guestSent(episode),
    }
  }
  const show = showFrom(link)
  const recordOn = link.recordOn ?? recordingDay(today)
  return {
    connected: false,
    cancelled: false,
    show,
    recordOn,
    time: link.time ?? '10:00',
    words: guestMessage({
      guest: link.guest,
      host: firstName(show.host),
      day: formatDay(recordOn),
    }),
    guest: link.guest,
    fullName: link.personal.guest ? link.guest : 'Priya Raman',
    intro: '',
    mode: link.mode ?? 'studio',
    research: link.personal.guest ? null : 'priya',
    sent: null,
  }
}

export function friendInvite(link: LinkInfo, today: string): FriendInvite {
  const ws = read()
  const found = link.token ? findFriend(ws, link.token) : undefined
  if (found) {
    const [episode, friend] = found
    const show = ws.show ?? SAMPLE_SHOW
    return {
      connected: true,
      cancelled: episode.cancelled,
      show,
      recordOn: episode.recordOn,
      time: episode.time,
      words: friendWords(show, episode, friend),
      friend: firstName(friend.name),
      guest: firstName(episode.guest),
      sent: friendSent(friend),
      ended: friendEnded(friend),
    }
  }
  const show = showFrom(link)
  const recordOn = link.recordOn ?? recordingDay(today)
  const { friend, guest } = link
  return {
    connected: false,
    cancelled: false,
    show,
    recordOn,
    time: link.time ?? '10:00',
    words: friendMessage({
      friend,
      guest,
      host: firstName(show.host),
      show: show.name,
      day: formatDay(recordOn),
      // A link with a token and no data here can be from a host who thought of the friend.
      named: !link.token,
    }),
    friend,
    guest,
    sent: null,
    ended: null,
  }
}

/** Changes nothing when this browser has no episode for the link. */
export function deliver(action: Undated<VisitorAction>): void {
  const ws = read()
  if (findGuest(ws, action.token) || findFriend(ws, action.token)) {
    write({ ...action, at: Date.now() })
  }
}
