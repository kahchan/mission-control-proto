import { cn } from 'cn'
import { useId } from 'react'
import { ART, type ArtName } from './art'

// The headline is on the grid of the art, 40 from the left, so that both keep one column.
const TOP = 30
const SIDE = 40
/** How far a wide poster goes to the left of the art, for the headline. */
const WIDE = 626

/**
 * A layered poster from the brand. It is for a page with nothing on it yet, never beside work.
 * One piece is orange: the piece that the headline is about.
 */
export function Poster({
  art,
  wide,
  className,
}: {
  art: ArtName
  /** Puts the headline to the left of the art, and not above it. */
  wide?: boolean
  className?: string
}) {
  const { headline, top, bottom, bleed, shapes, micro } = ART[art]
  const id = useId()
  const [x, y] = wide ? [-WIDE, top] : [0, TOP]
  return (
    <svg
      viewBox={`${x} ${y} ${534 - x} ${bottom - y}`}
      preserveAspectRatio={bleed === 'left' ? 'xMinYMid' : 'xMaxYMid'}
      role="img"
      aria-label={headline.join(' ')}
      className={cn('block w-full bg-foreground fill-current text-paper', className)}
    >
      <text className="text-[60px] font-extrabold tracking-[-0.035em]">
        {headline.map((line, i) => (
          <tspan key={line} x={x + SIDE - 1} y={y + 84 + i * 59}>
            {line}
          </tspan>
        ))}
      </text>
      <clipPath id={id}>
        {shapes.map(({ d }, i) => (
          <path key={i} d={d} clipRule="evenodd" />
        ))}
      </clipPath>
      <g className="font-mono text-[12px]">
        {micro(false)}
        {shapes.map(({ d, orange, on }, i) => (
          <g key={i}>
            {on && (
              <clipPath id={`${id}-${i}`}>
                <path d={on} />
              </clipPath>
            )}
            <path
              d={d}
              fillRule="evenodd"
              className={cn(orange && 'fill-record')}
              clipPath={on && `url(#${id}-${i})`}
            />
          </g>
        ))}
        <g clipPath={`url(#${id})`} className="text-foreground">
          {micro(true)}
        </g>
      </g>
    </svg>
  )
}
