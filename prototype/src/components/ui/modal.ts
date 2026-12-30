/** What the dialog and the alert dialog look like. */
export const BACKDROP =
  'fixed inset-0 z-50 bg-foreground/40 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0'

export const POPUP =
  'fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100%-2rem)] w-[calc(100%-2rem)] max-w-110 -translate-x-1/2 -translate-y-1/2 flex-col gap-6 overflow-y-auto rounded-xl bg-popover p-6 text-popover-foreground shadow-float transition-[opacity,scale] duration-200 ease-out-strong data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0'

export const HEAD = 'flex flex-col gap-2'
export const TITLE = 'text-lg font-semibold'

/** The action is first in the page, and on the right of a wide screen. */
export const ACTIONS = 'flex flex-col gap-2 sm:flex-row-reverse sm:justify-start'
