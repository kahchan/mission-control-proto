import { QUESTION_NUMBERS } from './content.ts'
import { firstName } from './model.ts'
import type { Episode, Friend, QuestionNumber, Reply } from './model.ts'
import { segmentsFor } from './research.ts'
import type { Segment } from './research.ts'

export type DocItem = {
  key: string
  kind: 'answer' | 'surprise' | 'background'
  from: string
  /** The host may use the story, but must say "a friend" and not the name. */
  anonymous: boolean
  token: string
  replies: Reply[]
}

export type DocSegment = Segment & {
  items: DocItem[]
  /** True when the question can touch what the guest wants to avoid. */
  close: boolean
}

export type HostDoc = {
  segments: DocSegment[]
  /** Answers that fit no segment. They must still be somewhere. */
  more: DocItem[]
  /** Friend stories that the host has left out. */
  left: DocItem[]
}

function orderSegments(segments: Segment[], order: string[]): Segment[] {
  const place = (s: Segment) => {
    const at = order.indexOf(s.id)
    return at < 0 ? order.length + segments.indexOf(s) : at
  }
  return [...segments].sort((a, b) => place(a) - place(b))
}

function friendItem(friend: Friend): DocItem {
  const first = firstName(friend.name)
  return {
    key: friend.token,
    kind: friend.use === 'air' ? 'surprise' : 'background',
    from: first,
    anonymous: friend.use === 'air' && friend.credit === 'friend',
    token: friend.token,
    replies: ([1, 2] as const).flatMap((q) => friend.replies[q] ?? []),
  }
}

const COMMON = new Set(
  (
    'about after again ago all almost and any anything are ask asked asks because been before but can ' +
    'could did does don each ever every first for from get gets got had has have her him his how ' +
    'into its just last let like made make more most much name nearly never new nor not nothing now off ' +
    'one only other our out own people question questions really said say says see she should some ' +
    'something start started still stop stops stories story talk tell tells than that the their ' +
    'them then there these they thing things think this those time times told too two very want ' +
    'wants was way well went were what when where which while who why will with would wrong year ' +
    'years yes yet you your am an as at be by co do go he if in is it ll me my no of oh ok on or ' +
    're so to up us ve we'
  ).split(' '),
)

/**
 * The words that can name a subject. Short ones count ("bank", "ex"): a missed warning costs more
 * than a false one, because the host can read "no warning" as "safe".
 */
function subjects(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^\p{L}\p{M}]+/u)
    .filter((word) => word.length >= 2 && !COMMON.has(word))
    .map((word) => word.replace(/s$/, ''))
}

export function isClose(offLimits: string, texts: string[]): boolean {
  const avoid = new Set(subjects(offLimits))
  return texts.some((text) => subjects(text).some((word) => avoid.has(word)))
}

export function buildDoc(episode: Episode): HostDoc {
  const guest = firstName(episode.guest)
  const answer = (q: QuestionNumber): DocItem[] => {
    const reply = episode.replies[q]
    return reply
      ? [
          {
            key: `q${q}`,
            kind: 'answer',
            from: guest,
            anonymous: false,
            token: episode.token,
            replies: [reply],
          },
        ]
      : []
  }

  // Placed before the host's own order, so that a move does not deal the stories out again.
  const base = segmentsFor(episode.research)
  const placed = new Map<string, DocItem[]>(base.map((s) => [s.id, []]))
  const stories = episode.friends.filter((f) => f.status === 'answered' && f.inDoc)
  for (const friend of stories) {
    const emptiest = base.reduce((a, b) =>
      placed.get(b.id)!.length < placed.get(a.id)!.length ? b : a,
    )
    const chosen = placed.get(friend.segment ?? '') ?? placed.get(emptiest.id)!
    chosen.push(friendItem(friend))
  }

  const used = base.flatMap((s) => s.questions)
  return {
    segments: orderSegments(base, episode.order).map((s) => {
      const ask = episode.asks[s.id]?.trim() || s.ask
      return {
        ...s,
        ask,
        close: isClose(episode.offLimits, [ask, s.title, s.why?.text ?? '']),
        items: [...s.questions.flatMap(answer), ...placed.get(s.id)!],
      }
    }),
    more: QUESTION_NUMBERS.filter((q) => !used.includes(q)).flatMap(answer),
    left: episode.friends.filter((f) => f.status === 'answered' && !f.inDoc).map(friendItem),
  }
}

/** Words for a reply in the doc. A real recording has no words until the host writes a note. */
export function replyWords(reply: Reply): string | null {
  return reply.kind === 'text' ? reply.text : reply.note.trim() || reply.heard
}

export function itemLabel(item: DocItem): string {
  if (item.kind === 'answer') return item.from
  const story = `${item.from}’s story`
  if (item.kind === 'background') return `${story} · background only, do not repeat`
  return item.anonymous ? `${story} · on air, say “a friend”` : `${story} · on air`
}

/** The order with one segment one place up or down. */
export function moved(order: string[], id: string, by: -1 | 1): string[] {
  const from = order.indexOf(id)
  const to = from + by
  if (from < 0 || to < 0 || to >= order.length) return order
  const next = [...order]
  ;[next[from], next[to]] = [next[to], next[from]]
  return next
}

/** The sources that the doc cites, with their numbers. */
export function citedSources(doc: HostDoc, sources: { title: string; kind: string }[]) {
  const cited = new Set(doc.segments.flatMap((s) => s.why?.sources ?? []))
  return sources.flatMap((source, i) => (cited.has(i + 1) ? [{ number: i + 1, ...source }] : []))
}
