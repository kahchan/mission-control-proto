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

export function recordingDay(todayIso: string): string {
  const d = fromIso(todayIso)
  d.setDate(d.getDate() + LEAD_DAYS)
  d.setDate(d.getDate() + ((THURSDAY - d.getDay() + 7) % 7))
  return toIsoDay(d)
}

export function formatDay(iso: string): string {
  const d = fromIso(iso)
  const weekday = d.toLocaleDateString('en-NZ', { weekday: 'long' })
  const month = d.toLocaleDateString('en-NZ', { month: 'long' })
  // A no-break space, so that the day stays with its month.
  return `${weekday} ${d.getDate()}\u00a0${month}`
}
