import { Menu as MenuPrimitive } from '@base-ui/react/menu'
import type { ReactNode } from 'react'

export const Menu = MenuPrimitive.Root
export const MenuTrigger = MenuPrimitive.Trigger

export function MenuContent({ children }: { children: ReactNode }) {
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Positioner align="end" sideOffset={4} collisionPadding={16} className="z-50">
        <MenuPrimitive.Popup className="flex min-w-48 flex-col rounded-lg border bg-popover p-1 text-sm text-popover-foreground shadow-float outline-none origin-(--transform-origin) transition-[opacity,scale] duration-150 ease-out-strong data-ending-style:scale-97 data-ending-style:opacity-0 data-ending-style:duration-100 data-instant:transition-none data-starting-style:scale-97 data-starting-style:opacity-0">
          {children}
        </MenuPrimitive.Popup>
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  )
}

export function MenuItem(props: MenuPrimitive.Item.Props) {
  return (
    <MenuPrimitive.Item
      className="flex h-9 cursor-pointer items-center rounded-sm px-2 outline-none data-highlighted:bg-accent pointer-coarse:h-11"
      {...props}
    />
  )
}
