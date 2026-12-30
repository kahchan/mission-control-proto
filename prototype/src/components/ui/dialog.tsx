import { Dialog as DialogPrimitive } from '@base-ui/react/dialog'
import type { ReactNode } from 'react'
import { BACKDROP, HEAD, POPUP, TITLE } from '@/components/ui/modal'

export function Dialog({
  open,
  onOpenChange,
  children,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  children: ReactNode
}) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      {children}
    </DialogPrimitive.Root>
  )
}

export function DialogContent({
  title,
  description,
  finalFocus,
  children,
}: {
  title: string
  description?: ReactNode
  finalFocus?: DialogPrimitive.Popup.Props['finalFocus']
  children: ReactNode
}) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Backdrop className={BACKDROP} />
      <DialogPrimitive.Popup finalFocus={finalFocus} className={POPUP}>
        <div className={HEAD}>
          <DialogPrimitive.Title className={TITLE}>{title}</DialogPrimitive.Title>
          {description && <DialogPrimitive.Description>{description}</DialogPrimitive.Description>}
        </div>
        {children}
      </DialogPrimitive.Popup>
    </DialogPrimitive.Portal>
  )
}
