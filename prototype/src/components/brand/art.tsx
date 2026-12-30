import type { ReactNode } from 'react'

export type ArtName = 'listen' | 'speak' | 'plan' | 'meet'

type Shape = {
  d: string
  orange?: boolean
  /** Shows only the part that lies on this other shape. */
  on?: string
}

type Art = {
  headline: [string, string]
  /** Where the art starts and ends on the poster, with some space. */
  top: number
  bottom: number
  /** The edge that the art runs off. */
  bleed: 'left' | 'right'
  shapes: Shape[]
  /** The small graphics. They are drawn twice: light on the ground, and dark on the shapes. */
  micro: (onShapes: boolean) => ReactNode
}

const LINE = 13

// Upright bars, with time from left to right. The last day is the loud one.
const BARS = [
  27.5, 39.4, 14, 13.5, 21.6, 26.4, 66.1, 20.6, 46.4, 22.6, 30, 55.2, 9.7, 29.9, 17.1, 12, 15.4,
  10.6, 54, 34.4, 35.7, 25.8, 17.2, 42.5, 118.1, 167.3, 157.4, 70.6, 79.5, 91.1, 166, 181.2, 94.4,
]
const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri']

const STORY = [
  'we signed on a monday.',
  'great day. there was cake.',
  '',
  'then it all got a bit slow.',
  'you know how it is. the',
  'numbers moved around, the',
  'plan moved around.',
  '',
  'we had nine days of cash.',
  'i told nobody. i went home',
  'and i made dinner.',
  '',
  'anyway. by the summer we',
  'were fine again.',
  'so that was that.',
]
const LEFT_OUT = [8, 9, 10]

const PEOPLE = [
  { name: 'co-founder', x: 40, y: 421, from: 118, to: 460 },
  { name: 'first hire', x: 118, y: 447, from: 196, to: 446 },
  { name: 'old boss', x: 40, y: 473, from: 103.6, to: 196 },
  { name: 'sister', x: 430, y: 499, from: 479.2, to: 534 },
]

const FIRST_BUBBLE =
  'M74 390L122 274L326 236L420 266L446 368L408 454L252 522L218 527L132 736L158 510L94 470Z'
const SECOND_BUBBLE = 'M258 476L280 388L352 346L588 302L604 530L508 588L516 742L438 600L304 568Z'

/** The layered posters of the brand canvas, on their own 534 by 1000 grid. */
export const ART: Record<ArtName, Art> = {
  listen: {
    headline: ['What did you say', 'that Friday?'],
    top: 250,
    bottom: 822,
    bleed: 'left',
    shapes: [
      {
        d: 'M44 560L52 440L120 326L240 274L348 322L404 420L416 560L408 734L350 782L354 560L346 446L302 372L232 338L158 370L112 456L104 570L110 770L50 716Z',
      },
      { d: 'M352 464L474 440L462 734L342 714Z', orange: true },
      { d: 'M-12 478L70 464L62 724L-12 736Z', orange: true },
    ],
    micro: () => (
      <>
        {BARS.map((height, i) => (
          <rect key={i} x={40 + i * LINE} y={600 - height / 2} width={4} height={height} />
        ))}
        {DAYS.map((day, i) => (
          <text key={day} x={40 + i * 6 * LINE} y={487}>
            {day}
          </text>
        ))}
      </>
    ),
  },
  speak: {
    headline: ['Say the part you', 'left out.'],
    top: 250,
    bottom: 822,
    bleed: 'right',
    shapes: [
      { d: 'M176 352L214 300L300 274L402 282L452 338Z' },
      { d: 'M132 372L470 352L480 410L146 428Z' },
      { d: 'M140 530L476 522L452 586L156 592Z' },
      { d: 'M172 610L440 602L398 650L330 668L236 664L192 640Z' },
      { d: 'M286 684L346 678L366 746L498 738L520 806L164 806L150 756L280 750Z' },
      { d: 'M104 446L512 436L500 506L118 512Z', orange: true },
    ],
    micro: (onShapes) =>
      STORY.map((line, i) => (
        <text
          key={i}
          x={40}
          y={307 + i * 1.5 * LINE}
          className={!onShapes && LEFT_OUT.includes(i) ? 'fill-record' : undefined}
        >
          {line}
        </text>
      )),
  },
  plan: {
    headline: ['The good one', 'is next.'],
    top: 230,
    bottom: 870,
    bleed: 'right',
    shapes: [
      {
        d: 'M680 522.4L656.7 674.4L574.8 769.9L440.7 842.5L350.4 849.3L198.2 803.9L135.3 735.8L72.1 629.1L73.5 481.8L146.9 360.4L194.8 294.3L327.7 255.1L466.1 270.1L577.9 314.7L664.8 439.8ZM451.6 542.5L437.5 597L395.6 629.1L333 617.2L297.5 581.1L296.4 521.2L340.2 476.5L382.2 468.8L437.4 500.4Z',
      },
      {
        d: 'M420.4 547.3L403 584.6L363.9 597.9L328.2 573.2L328.6 536L360.2 507.4L398.4 512.1Z',
        orange: true,
      },
    ],
    micro: (onShapes) =>
      onShapes && (
        <g textAnchor="middle">
          {[268, 236, 204, 172, 140, 108].map((r) => (
            <circle
              key={r}
              cx={372}
              cy={552}
              r={r}
              fill="none"
              stroke="currentColor"
              strokeWidth={1.5}
            />
          ))}
          {[89, 121, 153, 185, 217, 249, 281, 372].map((x, i) => (
            <text key={x} x={x} y={556}>
              0{i + 1}
            </text>
          ))}
        </g>
      ),
  },
  meet: {
    headline: ['Ask the people', 'who were there.'],
    top: 210,
    bottom: 768,
    bleed: 'right',
    shapes: [
      { d: FIRST_BUBBLE },
      { d: SECOND_BUBBLE },
      { d: SECOND_BUBBLE, orange: true, on: FIRST_BUBBLE },
    ],
    micro: () =>
      PEOPLE.map(({ name, x, y, from, to }) => (
        <g key={name}>
          <text x={x} y={y}>
            {name}
          </text>
          <rect x={from} y={y - 5} width={to - from} height={3} />
          {to < 534 && <rect x={to - 3} y={y - 11} width={3} height={15} />}
        </g>
      )),
  },
}
