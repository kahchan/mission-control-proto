import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import type { Research } from '@/lib/research'

/** Source numbers. Each one opens its source. */
export function Cite({ numbers, sources }: { numbers: number[]; sources: Research['sources'] }) {
  // The touch areas are 44 high and meet between the numbers. They must not cover a neighbour.
  // Isolated, so that the areas stay above the page behind the numbers.
  return (
    <span className="relative isolate inline-flex gap-1 pl-1">
      {numbers.map((n) => (
        <Popover key={n}>
          <PopoverTrigger
            aria-label={`Source ${n}`}
            className="relative rounded-sm text-sm font-medium text-signal tabular-nums after:absolute after:inset-0 after:-z-10 hover:bg-accent pointer-coarse:after:-inset-x-0.5 pointer-coarse:after:-inset-y-3 pointer-coarse:first:after:-left-3.5 pointer-coarse:last:after:-right-3.5 print:text-xs print:text-foreground"
          >
            [{n}]
          </PopoverTrigger>
          <PopoverContent>
            <span className="font-medium">{sources[n - 1]?.title}</span>
            <span className="text-muted-foreground">{sources[n - 1]?.kind}</span>
          </PopoverContent>
        </Popover>
      ))}
    </span>
  )
}
