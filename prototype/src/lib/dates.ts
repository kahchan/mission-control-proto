const LEAD_DAYS = 21
const THURSDAY = 4

// Local noon, so a DST shift cannot move the calendar day.
function fromIso(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d, 12)
}

export function toIsoDay(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function isIsoDay(raw: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(raw) && toIsoDay(fromIso(raw)) === raw
}

function addDays(iso: string, days: number): string {
  const d = fromIso(iso)
  d.setDate(d.getDate() + days)
  return toIsoDay(d)
}

function daysBetween(from: string, to: string): number {
  return Math.round((fromIso(to).getTime() - fromIso(from).getTime()) / 86_400_000)
}

/** The first Thursday at least `lead` days away. */
export function recordingDay(todayIso: string, lead = LEAD_DAYS): string {
  const d = fromIso(addDays(todayIso, lead))
  return addDays(toIsoDay(d), (THURSDAY - d.getDay() + 7) % 7)
}

function format(iso: string, length: 'long' | 'short'): string {
  const d = fromIso(iso)
  const weekday = d.toLocaleDateString('en-NZ', { weekday: length })
  const month = d.toLocaleDateString('en-NZ', { month: length })
  // A no-break space, so that the day stays with its month.
  return `${weekday} ${d.getDate()}\u00a0${month}`
}

export function formatDay(iso: string): string {
  return format(iso, 'long')
}

export function formatShortDay(iso: string): string {
  return format(iso, 'short')
}

/** "today", "tomorrow", "in 6 days", "3 days ago" */
export function relativeDay(todayIso: string, iso: string): string {
  const days = daysBetween(todayIso, iso)
  if (days === 0) return 'today'
  if (days === 1) return 'tomorrow'
  if (days === -1) return 'yesterday'
  return days > 0 ? `in ${days} days` : `${-days} days ago`
}
