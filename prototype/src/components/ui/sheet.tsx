import { Dialog as DialogPrimitive } from '@base-ui/react/dialog'
import type { ReactNode } from 'react'
import { ignoreDoubleTap } from '@/lib/doubleTap'

export const SheetTrigger = DialogPrimitive.Trigger

export function Sheet({
  open,
  onOpenChange,
  children,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  children: ReactNode
}) {
  return (
    <DialogPrimitive.Root
      open={open}
      onOpenChange={(next) => {
        if (next) ignoreDoubleTap()
        onOpenChange(next)
      }}
    >
      {children}
    </DialogPrimitive.Root>
  )
}

type SheetContentProps = {
  title: string
  finalFocus?: DialogPrimitive.Popup.Props['finalFocus']
  children: ReactNode
}

/** A panel from the left edge. */
export function SheetContent({ title, finalFocus, children }: SheetContentProps) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Backdrop className="fixed inset-0 z-50 bg-foreground/40 transition-opacity duration-280 data-ending-style:opacity-0 data-ending-style:duration-200 data-starting-style:opacity-0" />
      <DialogPrimitive.Popup
        finalFocus={finalFocus}
        className="fixed inset-y-0 left-0 z-50 flex w-70 flex-col shadow-float transition-transform duration-280 ease-out-strong data-ending-style:-translate-x-full data-ending-style:duration-200 data-starting-style:-translate-x-full"
      >
        <DialogPrimitive.Title className="sr-only">{title}</DialogPrimitive.Title>
        {children}
      </DialogPrimitive.Popup>
    </DialogPrimitive.Portal>
  )
}
