import { QUESTION_NUMBERS } from './content.ts'
import { firstName, isNew } from './model.ts'
import type { Episode, Friend, FriendStatus, Workspace } from './model.ts'

export type Tab = 'research' | 'answers' | 'friends' | 'doc'

export type NextStep = {
  /** True when the host has something to do. False when other people have. */
  needsHost: boolean
  text: string
  action: string
  tab: Tab
  mark: Mark
  /** The friend that the step is about, when it is about one. */
  friend?: string
}

/** The shape of a status. Words always go with it. */
export type Mark = FriendStatus | 'new'

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

export function isResearching(episode: Episode, now: number): boolean {
  return now < episode.researchReadyAt
}

/** The one place that decides what the host does next. The list, the header and the tabs all use it. */
export function nextStep(ws: Workspace, episode: Episode, now: number): NextStep {
  const guest = firstName(episode.guest)
  const { friends } = episode
  const host = (text: string, action: string, tab: Tab, mark: Mark, friend?: Friend) => ({
    needsHost: true,
    text,
    action,
    tab,
    mark,
    friend: friend?.token,
  })
  const wait = (text: string, tab: Tab, mark: Mark, friend?: Friend) => ({
    needsHost: false,
    text,
    action: 'Open',
    tab,
    mark,
    friend: friend?.token,
  })

  if (episode.cancelled) return wait('Cancelled', 'research', 'withdrawn')
  if (isResearching(episode, now)) return wait(`Researching ${guest}`, 'research', 'unsent')
  if (episode.status === 'unsent')
    return host(`Send ${guest} the link`, 'Send the link', 'answers', 'unsent')
  if (isNew(ws, episode)) return host(`${guest} answered`, 'Read the answers', 'answers', 'new')

  const news = friends.filter((f) => isNew(ws, f))
  const closed = (status: FriendStatus) => {
    const friend = news.find((f) => f.status === status)
    if (!friend) return
    const what = status === 'withdrawn' ? 'took the story back' : 'said no'
    return host(`${firstName(friend.name)} ${what}`, 'Open', 'friends', 'new', friend)
  }
  // A story that the host must no longer use comes before the new ones.
  const takenBack = closed('withdrawn')
  if (takenBack) return takenBack

  const fresh = news.filter((f) => f.status === 'answered')
  if (fresh.length === 1) {
    const name = firstName(fresh[0].name)
    return host(`${name} answered`, 'Read the story', 'friends', 'new', fresh[0])
  }
  if (fresh.length > 1)
    return host(`${fresh.length} friends answered`, 'Read the stories', 'friends', 'new', fresh[0])
  const saidNo = closed('declined')
  if (saidNo) return saidNo

  const newDate = (name: string, tab: Tab, mark: Mark, friend?: Friend) =>
    host(`Send ${name} the new date`, 'Send the date', tab, mark, friend)
  if (episode.outdated && episode.status !== 'answered')
    return newDate(guest, 'answers', episode.status)
  const dated = friends.filter(hasOldDate)
  if (dated.length > 0) {
    const [first] = dated
    const who = dated.length === 1 ? firstName(first.name) : `${dated.length} friends`
    return newDate(who, 'friends', first.status, first)
  }

  const unsent = friends.filter((f) => f.status === 'unsent')
  const ready = unsent.filter((f) => f.contact)
  if (ready.length > 0) {
    const text = `${plural(ready.length, 'friend link')} to send`
    return host(text, 'Send links', 'friends', 'unsent', ready[0])
  }
  if (unsent.length > 0) {
    const [first] = unsent
    return host(
      unsent.length === 1
        ? `Add a contact for ${firstName(first.name)}`
        : `Add ${unsent.length} contacts`,
      'Add contact',
      'friends',
      'unsent',
      first,
    )
  }

  if (episode.status !== 'answered') return wait(`Waiting for ${guest}`, 'answers', episode.status)
  const open = friends.filter((f) => f.status === 'copied' || f.status === 'opened')
  const mark = open.some((f) => f.status === 'opened') ? 'opened' : 'copied'
  if (open.length === 1)
    return wait(`Waiting for ${firstName(open[0].name)}`, 'friends', mark, open[0])
  if (open.length > 1) return wait(`Waiting for ${open.length} friends`, 'friends', mark, open[0])
  if ((ws.seen[docKey(episode.id)] ?? 0) < docAnsweredAt(episode))
    return host('Host doc is ready', 'Read the doc', 'doc', 'answered')
  return wait('Ready to record', 'doc', 'answered')
}

/** Where `seen` keeps the time of the host doc that the host last opened. */
export const docKey = (id: string) => `doc:${id}`

/** When the host doc last changed by an answer, or by a story taken back. 0 with no answers. */
export function docAnsweredAt(episode: Episode): number {
  const stories = episode.friends.filter(
    (f) => (f.status === 'answered' || f.status === 'withdrawn') && f.inDoc,
  )
  const guest = episode.status === 'answered' ? episode.at : 0
  return Math.max(guest, ...stories.map((f) => f.at))
}

/** Real answers only, as "5 of 5". Null before the guest answers. */
export function answerCount(episode: Episode): { given: number; of: number } | null {
  if (episode.status !== 'answered') return null
  return { given: Object.keys(episode.replies).length, of: QUESTION_NUMBERS.length }
}

export function friendCount(episode: Episode): { answered: number; of: number } | null {
  const { friends } = episode
  if (friends.length === 0) return null
  return { answered: friends.filter((f) => f.status === 'answered').length, of: friends.length }
}

export function hasNewFriend(ws: Workspace, episode: Episode): boolean {
  return episode.friends.some((f) => isNew(ws, f))
}

export function hasNew(ws: Workspace, episode: Episode): boolean {
  return isNew(ws, episode) || hasNewFriend(ws, episode)
}

/** The status of one friend in the list. `fresh` keeps the mark while the host still reads. */
export function friendLabel(friend: Friend, fresh: boolean): { mark: Mark; text: string } {
  if (fresh) return { mark: 'new', text: `New · ${statusText(friend.status).toLowerCase()}` }
  if (friend.status === 'unsent' && !friend.contact) return { mark: 'unsent', text: 'No contact' }
  return { mark: friend.status, text: statusText(friend.status) }
}

export function consentLine(friend: Friend): string {
  if (friend.use === 'background') return 'Background only · do not repeat on air'
  if (friend.credit === 'friend') return 'Can say it on air as “a friend”'
  return `Can say it on air, with ${firstName(friend.name)}’s name`
}

function hasOldDate(friend: Friend): boolean {
  return Boolean(friend.outdated) && (friend.status === 'copied' || friend.status === 'opened')
}

/** Which friend to show first: the same order as the next step, then the first. */
export function firstFriend(ws: Workspace, episode: Episode): Friend | undefined {
  const { friends } = episode
  return (
    friends.find((f) => isNew(ws, f)) ??
    friends.find(hasOldDate) ??
    friends.find((f) => f.status === 'unsent') ??
    friends[0]
  )
}

export function statusText(status: FriendStatus): string {
  switch (status) {
    case 'unsent':
      return 'Not sent'
    // Copied is not sent: the host can forget to paste it.
    case 'copied':
      return 'Copied, not opened yet'
    case 'opened':
      return 'Opened, no answer yet'
    case 'answered':
      return 'Answered'
    case 'declined':
      return 'Said no'
    case 'withdrawn':
      return 'Took it back'
  }
}

export function timeAgo(at: number, now: number): string {
  const minutes = Math.floor((now - at) / 60_000)
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${plural(minutes, 'minute')} ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${plural(hours, 'hour')} ago`
  return `${plural(Math.floor(hours / 24), 'day')} ago`
}

/** By recording date, with cancelled episodes last. */
export function byDate(episodes: Episode[]): Episode[] {
  const key = (e: Episode) => `${e.cancelled ? 1 : 0}${e.recordOn}T${e.time}`
  return [...episodes].sort((a, b) => key(a).localeCompare(key(b)))
}
