import { Popover as PopoverPrimitive } from '@base-ui/react/popover'
import type { ReactNode } from 'react'

export const Popover = PopoverPrimitive.Root
export const PopoverTrigger = PopoverPrimitive.Trigger

export function PopoverContent({ children }: { children: ReactNode }) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Positioner sideOffset={8} collisionPadding={16} className="z-50">
        <PopoverPrimitive.Popup className="flex max-w-64 flex-col gap-1 rounded-lg border bg-popover p-4 text-sm text-popover-foreground shadow-float transition-opacity duration-100 data-ending-style:opacity-0 data-starting-style:opacity-0">
          {children}
        </PopoverPrimitive.Popup>
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  )
}
