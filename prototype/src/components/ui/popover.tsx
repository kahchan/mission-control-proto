import { Popover as PopoverPrimitive } from '@base-ui/react/popover'
import type { ReactNode } from 'react'

export const Popover = PopoverPrimitive.Root
export const PopoverTrigger = PopoverPrimitive.Trigger

export function PopoverContent({ children }: { children: ReactNode }) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Positioner sideOffset={8} collisionPadding={16} className="z-50">
        <PopoverPrimitive.Popup className="flex max-w-64 flex-col gap-1 rounded-lg border bg-popover p-4 text-sm text-popover-foreground shadow-float origin-(--transform-origin) transition-[opacity,scale] duration-150 ease-out-strong data-ending-style:scale-97 data-ending-style:opacity-0 data-ending-style:duration-100 data-instant:transition-none data-starting-style:scale-97 data-starting-style:opacity-0">
          {children}
        </PopoverPrimitive.Popup>
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  )
}
