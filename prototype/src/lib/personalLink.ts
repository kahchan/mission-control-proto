export type LinkInfo = {
  friend: string
  guest: string
  personal: { friend: boolean; guest: boolean }
  at: string | null
  panel: boolean
  key: string
}

export const SAMPLE = { friend: 'Tom', guest: 'Priya' }

const MAX_NAME = 40

function cleanName(raw: string | null): string | null {
  const kept = (raw ?? '')
    .normalize('NFC')
    .replace(/[^\p{L}\p{M}\s'’\-\u200C\u200D]/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
  const name = Array.from(kept).slice(0, MAX_NAME).join('').trim()
  return /\p{L}/u.test(name) ? name : null
}

export function parseLink(hash: string): LinkInfo {
  // Some mail and chat apps HTML-escape the separator.
  const params = new URLSearchParams(hash.replace(/^#/, '').replace(/&amp;/g, '&'))
  const friend = cleanName(params.get('f'))
  const guest = cleanName(params.get('g'))
  const names = { friend: friend ?? SAMPLE.friend, guest: guest ?? SAMPLE.guest }
  return {
    ...names,
    personal: { friend: friend !== null, guest: guest !== null },
    at: params.get('at') || null,
    panel: params.get('panel') === '1',
    key: `${names.friend}|${names.guest}`,
  }
}

// Chat apps cut trailing punctuation from links, so encode what encodeURIComponent leaves.
function encode(value: string): string {
  return encodeURIComponent(value.replace(/\p{Surrogate}/gu, '')).replace(
    /['()*!.]/g,
    (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`,
  )
}

export function buildHash(o: { friend?: string; guest?: string; at?: string }): string {
  const pairs = [
    ['f', o.friend],
    ['g', o.guest],
    ['at', o.at],
  ]
  return `#${pairs.flatMap(([k, v]) => (v ? [`${k}=${encode(v)}`] : [])).join('&')}`
}
