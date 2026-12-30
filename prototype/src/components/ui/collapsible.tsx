import { Collapsible as CollapsiblePrimitive } from '@base-ui/react/collapsible'
import { ChevronDown } from 'lucide-react'
import type { ReactNode } from 'react'

/** A 52 row that opens, with a line above and below. */
export function Collapsible({ label, children }: { label: string; children: ReactNode }) {
  return (
    <CollapsiblePrimitive.Root data-slot="collapsible" className="flex shrink-0 flex-col border-y">
      <CollapsiblePrimitive.Trigger className="group flex min-h-13 cursor-pointer items-center justify-between gap-2 text-left font-medium">
        {label}
        <ChevronDown
          aria-hidden="true"
          className="size-4 shrink-0 transition-transform duration-200 group-data-panel-open:rotate-180 motion-reduce:transition-none"
        />
      </CollapsiblePrimitive.Trigger>
      <CollapsiblePrimitive.Panel className="h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-200 ease-out-strong data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none">
        <div className="pb-4">{children}</div>
      </CollapsiblePrimitive.Panel>
    </CollapsiblePrimitive.Root>
  )
}
