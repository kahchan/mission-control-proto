/** One event in the local time of the reader, one hour long (RFC 5545). */
export function calendarFile(event: {
  day: string
  time: string
  title: string
  place: string | null
  uid: string
  now: Date
}): string {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Poducer//Prototype//EN',
    'BEGIN:VEVENT',
    `UID:${escape(event.uid)}@poducer`,
    `DTSTAMP:${stamp(event.now)}Z`,
    // No zone, so the calendar keeps the time as it is written.
    `DTSTART:${stamp(at(event.day, event.time, 0))}`,
    `DTEND:${stamp(at(event.day, event.time, 1))}`,
    `SUMMARY:${escape(event.title)}`,
    ...(event.place ? [`LOCATION:${escape(event.place)}`] : []),
    'END:VEVENT',
    'END:VCALENDAR',
  ]
  return lines.map(fold).join('\r\n') + '\r\n'
}

// UTC arithmetic, so that no time zone or clock change moves the wall time.
function at(day: string, time: string, plusHours: number): Date {
  const [y, m, d] = day.split('-').map(Number)
  const [h, min] = time.split(':').map(Number)
  return new Date(Date.UTC(y, m - 1, d, h + plusHours, min))
}

function stamp(date: Date): string {
  return date.toISOString().slice(0, 19).replace(/[-:]/g, '')
}

function escape(text: string): string {
  return text.replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n')
}

/** A line is at most 75 bytes. A character must not be cut. */
function fold(line: string): string {
  let out = ''
  let bytes = 0
  for (const char of line) {
    const size = new TextEncoder().encode(char).length
    if (bytes + size > 75) {
      out += '\r\n '
      bytes = 1
    }
    out += char
    bytes += size
  }
  return out
}
