export type Take = { url: string; ms: number; blob: Blob }

type Message =
  | { type: 'need'; key: string; ms: number }
  | { type: 'take'; key: string; blob: Blob; ms: number }
  | { type: 'drop'; key: string }

const takes = new Map<string, Take>()
// The key with the length, because a key is used again when a person records again.
const wanted = new Map<string, number>()
const listeners = new Set<() => void>()
let epoch = 0
let channel: BroadcastChannel | null = null

// Changes on each clear, so that a recording started before it is not saved after it.
export function takesEpoch(): number {
  return epoch
}

function put(key: string, blob: Blob, ms: number): void {
  remove(key)
  takes.set(key, { url: URL.createObjectURL(blob), ms, blob })
  listeners.forEach((l) => l())
}

function remove(key: string): void {
  const take = takes.get(key)
  if (!take) return
  URL.revokeObjectURL(take.url)
  takes.delete(key)
  listeners.forEach((l) => l())
}

export function saveTake(key: string, blob: Blob, ms: number): void {
  // A new recording made here must not be replaced by a copy from another page.
  wanted.delete(key)
  put(key, blob, ms)
}

export function getTake(key: string): Take | null {
  return takes.get(key) ?? null
}

export function subscribeTakes(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function clearTakes(): void {
  epoch++
  for (const key of [...takes.keys()]) {
    remove(key)
    channel?.postMessage({ type: 'drop', key } satisfies Message)
  }
}

/**
 * Lets the pages of one browser play each other's recordings while they are open. Nothing is
 * stored: a recording goes when the last page that has it closes.
 * A page keeps only the recordings that it made or asked for, so a guest never holds a friend's.
 */
export function openTakes(): void {
  if (channel || typeof BroadcastChannel === 'undefined') return
  channel = new BroadcastChannel('poducer:takes')
  channel.onmessage = ({ data }: MessageEvent<Message>) => {
    if (data.type === 'need' && takes.get(data.key)?.ms === data.ms) shareTake(data.key)
    if (data.type === 'take' && wanted.get(data.key) === data.ms) put(data.key, data.blob, data.ms)
    if (data.type === 'drop') remove(data.key)
  }
}

/** A page asks for the recording of an answer, and keeps listening for it. */
export function wantTake(key: string, ms: number): void {
  if (takes.get(key)?.ms === ms) return
  wanted.set(key, ms)
  channel?.postMessage({ type: 'need', key, ms } satisfies Message)
}

/** Sends a finished recording to the host's page. */
export function shareTake(key: string): void {
  const take = takes.get(key)
  if (take)
    channel?.postMessage({ type: 'take', key, blob: take.blob, ms: take.ms } satisfies Message)
}
