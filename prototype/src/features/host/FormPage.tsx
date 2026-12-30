import type { ReactNode } from 'react'

/** A title and a form, 560 wide. */
export function FormPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex max-w-140 flex-col gap-6">
      <h1 tabIndex={-1} className="text-xl font-semibold outline-none">
        {title}
      </h1>
      {children}
    </div>
  )
}
