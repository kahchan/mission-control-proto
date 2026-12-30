import { cn } from 'cn'

// The Line cut of the logo, from the brand canvas. Each letter is one piece of paper.
const LETTERS = [
  {
    x: 42,
    d: 'M20 -86L41 -67L38 -31L42 4L36 20L23 34L5 40L-13 38L-28 28L-38 12L-40 -6L-32 -23L-18 -36L-1 -41L12 -38L21 -31ZM-21 -7L-11 -20L6 -23L18 -14L22 1L16 16L1 22L-14 18L-22 7Z',
  },
  {
    x: 131,
    d: 'M-40 -6L-33 -23L-20 -36L-2 -41L16 -37L31 -26L40 -9L39 9L30 26L15 37L-4 41L-19 36L-33 24L-41 9ZM-21 -7L-11 -20L5 -23L18 -14L22 0L17 15L3 22L-13 18L-22 7Z',
  },
  {
    x: 220,
    d: 'M-42 -4L-35 -21L-22 -35L-4 -41L13 -38L28 -28L38 -12L39 6L32 23L18 36L1 40L-12 38L-20 32L-17 86L-41 67L-38 31ZM-21 -9L-10 -21L7 -23L19 -13L22 2L15 16L0 22L-14 18L-22 6Z',
  },
  {
    x: 305,
    d: 'M-41 -3L-36 -20L-24 -34L-6 -41L12 -38L28 -29L38 -13L40 5L33 22L20 35L2 41L-15 38L-30 28L-39 13ZM-20 -10L-8 -21L8 -22L20 -12L22 4L14 17L-2 22L-16 16L-22 4Z',
  },
  {
    x: 392,
    d: 'M21 -88L40 -72L39 -30L41 6L34 22L20 36L3 41L-15 37L-30 26L-40 9L-39 -9L-30 -26L-15 -37L3 -40L14 -37L20 -30ZM-22 -5L-13 -19L4 -23L17 -16L22 -1L17 15L3 22L-12 19L-21 9Z',
  },
]

/** The name, in the colour of the text around it. The record dot stays orange. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 -88 434 176"
      role="img"
      aria-label="dopod"
      className={cn('h-8 w-auto shrink-0 fill-current', className)}
    >
      {LETTERS.map(({ x, d }) => (
        <path key={x} d={d} transform={`translate(${x} 0)`} fillRule="evenodd" />
      ))}
      <path
        className="fill-record"
        d="M-10 -6.7L1.1 -12.3L11.1 -4.5L10 7.8L-1.1 12.3L-12.3 5.6Z"
        transform="translate(305 0)"
      />
    </svg>
  )
}
