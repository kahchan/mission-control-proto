import { Switch as SwitchPrimitive } from '@base-ui/react/switch'

export function Switch(props: SwitchPrimitive.Root.Props) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className="flex h-6 w-10 shrink-0 cursor-pointer items-center rounded-full bg-input p-1 transition-colors duration-100 data-checked:bg-primary"
      {...props}
    >
      <SwitchPrimitive.Thumb className="size-4 rounded-full bg-background transition-transform duration-100 data-checked:translate-x-4" />
    </SwitchPrimitive.Root>
  )
}
