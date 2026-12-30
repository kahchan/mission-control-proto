import type { ReactNode } from 'react'
import type { Mark } from '@/lib/nextStep'

// The shapes differ, so a status can be read without colour.
const SHAPES: Record<Mark, ReactNode> = {
  unsent: <circle cx="4" cy="4" r="3.25" fill="none" />,
  copied: (
    <>
      <circle cx="4" cy="4" r="3.25" fill="none" />
      <path d="M4 .75a3.25 3.25 0 0 0 0 6.5z" fill="currentColor" />
    </>
  ),
  opened: (
    <>
      <circle cx="4" cy="4" r="3.25" fill="none" />
      <circle cx="4" cy="4" r="1" fill="currentColor" />
    </>
  ),
  answered: <circle cx="4" cy="4" r="4" fill="currentColor" stroke="none" />,
  // The bowl of the logo. The ring keeps it clear on white, where orange alone is too weak.
  new: <circle cx="4" cy="4" r="3.6" strokeWidth="0.8" className="fill-record" />,
  declined: <path d="M1 4h6" />,
  withdrawn: <path d="M1 4h6" />,
}

function Shape({ mark }: { mark: Mark }) {
  return (
    <svg
      viewBox="0 0 8 8"
      aria-hidden="true"
      className="size-2 shrink-0"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      {SHAPES[mark]}
    </svg>
  )
}

export function Status({ mark, children }: { mark: Mark; children: ReactNode }) {
  return (
    <span className="flex max-w-full min-w-0 items-center gap-2 text-sm">
      <Shape mark={mark} />
      <span className="min-w-0 truncate">{children}</span>
    </span>
  )
}

export function NewDot() {
  return (
    <span className="flex shrink-0">
      <Shape mark="new" />
      <span className="sr-only">New</span>
    </span>
  )
}
