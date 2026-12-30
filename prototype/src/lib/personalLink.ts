import { isIsoDay } from './dates.ts'
import type { Mode } from './model.ts'

export type LinkInfo = {
  friend: string
  guest: string
  /** The host's app adds these. They let a link work on a device that has no episode data. */
  token: string | null
  show: string | null
  host: string | null
  recordOn: string | null
  time: string | null
  mode: Mode | null
  personal: { friend: boolean; guest: boolean }
  at: string | null
  panel: boolean
  key: string
}

export const SAMPLE = { friend: 'Tom', guest: 'Priya' }

const MAX_NAME = 40
const MAX_LINE = 60

function cleanName(raw: string | null): string | null {
  const kept = (raw ?? '')
    .normalize('NFC')
    .replace(/[^\p{L}\p{M}\s'’\-\u200C\u200D]/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
  const name = Array.from(kept).slice(0, MAX_NAME).join('').trim()
  return /\p{L}/u.test(name) ? name : null
}

// Shown as text only. Control and direction characters could still break the layout.
function cleanLine(raw: string | null): string | null {
  const kept = (raw ?? '')
    .normalize('NFC')
    .replace(/\s+/g, ' ')
    .replace(/[\p{Cc}\u202A-\u202E\u2066-\u2069]/gu, '')
    .trim()
  return Array.from(kept).slice(0, MAX_LINE).join('').trim() || null
}

function parseWhen(raw: string | null): { recordOn: string | null; time: string | null } {
  const [day, time] = (raw ?? '').split('T')
  return {
    recordOn: isIsoDay(day) ? day : null,
    time: /^([01]\d|2[0-3]):[0-5]\d$/.test(time ?? '') ? time : null,
  }
}

export function parseLink(hash: string): LinkInfo {
  // Some mail and chat apps HTML-escape the separator.
  const params = new URLSearchParams(hash.replace(/^#/, '').replace(/&amp;/g, '&'))
  const friend = cleanName(params.get('f'))
  const guest = cleanName(params.get('g'))
  const token = /^[a-z0-9]{8}$/.test(params.get('t') ?? '') ? params.get('t') : null
  const mode = params.get('m')
  const names = { friend: friend ?? SAMPLE.friend, guest: guest ?? SAMPLE.guest }
  return {
    ...names,
    token,
    show: cleanLine(params.get('s')),
    host: cleanLine(params.get('h')),
    ...parseWhen(params.get('d')),
    mode: mode === 'studio' || mode === 'online' ? mode : null,
    personal: { friend: friend !== null, guest: guest !== null },
    at: params.get('at') || null,
    panel: params.get('panel') === '1',
    key: token ?? `${names.friend}|${names.guest}`,
  }
}

// Chat apps cut trailing punctuation from links, so encode what encodeURIComponent leaves.
function encode(value: string): string {
  return encodeURIComponent(value.replace(/\p{Surrogate}/gu, '')).replace(
    /['()*!.]/g,
    (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`,
  )
}

export function buildHash(o: {
  friend?: string
  guest?: string
  at?: string
  token?: string
  show?: string
  host?: string
  when?: string
  mode?: Mode
}): string {
  const pairs = [
    ['f', o.friend],
    ['g', o.guest],
    ['s', o.show],
    ['h', o.host],
    ['d', o.when],
    ['m', o.mode],
    ['t', o.token],
    ['at', o.at],
  ]
  return `#${pairs.flatMap(([k, v]) => (v ? [`${k}=${encode(v)}`] : [])).join('&')}`
}
