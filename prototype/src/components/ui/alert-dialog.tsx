import { AlertDialog as AlertDialogPrimitive } from '@base-ui/react/alert-dialog'
import { type ReactNode, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { ACTIONS, BACKDROP, HEAD, POPUP, TITLE } from '@/components/ui/modal'
import { ignoreDoubleTap } from '@/lib/doubleTap'

export const AlertDialogTrigger = AlertDialogPrimitive.Trigger

type AlertDialogProps = {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  children: ReactNode
}

export function AlertDialog({ open, onOpenChange, children }: AlertDialogProps) {
  return (
    <AlertDialogPrimitive.Root
      open={open}
      onOpenChange={(next) => {
        if (next) ignoreDoubleTap()
        onOpenChange?.(next)
      }}
    >
      {children}
    </AlertDialogPrimitive.Root>
  )
}

type AlertDialogContentProps = {
  title: string
  description: string
  cancel: string
  finalFocus?: AlertDialogPrimitive.Popup.Props['finalFocus']
  children: ReactNode
}

export function AlertDialogContent({
  title,
  description,
  cancel,
  finalFocus,
  children,
}: AlertDialogContentProps) {
  const safe = useRef<HTMLButtonElement>(null)
  return (
    <AlertDialogPrimitive.Portal>
      <AlertDialogPrimitive.Backdrop className={BACKDROP} />
      {/* Return must not do the thing that the dialog asks about. */}
      <AlertDialogPrimitive.Popup initialFocus={safe} finalFocus={finalFocus} className={POPUP}>
        <div className={HEAD}>
          <AlertDialogPrimitive.Title className={TITLE}>{title}</AlertDialogPrimitive.Title>
          <AlertDialogPrimitive.Description>{description}</AlertDialogPrimitive.Description>
        </div>
        <div className={ACTIONS}>
          {children}
          <AlertDialogPrimitive.Close ref={safe} render={<Button variant="outline" />}>
            {cancel}
          </AlertDialogPrimitive.Close>
        </div>
      </AlertDialogPrimitive.Popup>
    </AlertDialogPrimitive.Portal>
  )
}
