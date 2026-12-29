import { AlertDialog as AlertDialogPrimitive } from '@base-ui/react/alert-dialog'
import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { ignoreDoubleTap } from '@/lib/doubleTap'

export const AlertDialogTrigger = AlertDialogPrimitive.Trigger

export function AlertDialog({ children }: { children: ReactNode }) {
  return (
    <AlertDialogPrimitive.Root onOpenChange={(open) => open && ignoreDoubleTap()}>
      {children}
    </AlertDialogPrimitive.Root>
  )
}

type AlertDialogContentProps = {
  title: string
  description: string
  cancel: string
  children: ReactNode
}

export function AlertDialogContent({
  title,
  description,
  cancel,
  children,
}: AlertDialogContentProps) {
  return (
    <AlertDialogPrimitive.Portal>
      <AlertDialogPrimitive.Backdrop className="fixed inset-0 z-50 bg-foreground/40 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0" />
      <AlertDialogPrimitive.Popup className="fixed top-1/2 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-110 -translate-x-1/2 -translate-y-1/2 flex-col gap-6 rounded-xl bg-popover p-6 text-popover-foreground shadow-float transition-[opacity,scale] duration-200 ease-out-strong data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0">
        <div className="flex flex-col gap-2">
          <AlertDialogPrimitive.Title className="text-lg font-semibold">
            {title}
          </AlertDialogPrimitive.Title>
          <AlertDialogPrimitive.Description>{description}</AlertDialogPrimitive.Description>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row-reverse sm:justify-start">
          {children}
          <AlertDialogPrimitive.Close render={<Button variant="outline" />}>
            {cancel}
          </AlertDialogPrimitive.Close>
        </div>
      </AlertDialogPrimitive.Popup>
    </AlertDialogPrimitive.Portal>
  )
}
