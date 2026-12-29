import type { ComponentProps } from 'react'
import { cn } from 'cn'

export function Textarea({ className, ...props }: ComponentProps<'textarea'>) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        'field-sizing-content min-h-40 w-full resize-none rounded-lg border border-input bg-background p-4 -outline-offset-1 text-base placeholder:text-muted-foreground',
        className,
      )}
      {...props}
    />
  )
}
