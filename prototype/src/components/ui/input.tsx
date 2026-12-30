import { Input as InputPrimitive } from '@base-ui/react/input'
import type { ComponentProps } from 'react'
import { cn } from 'cn'

export function Input({ className, ...props }: ComponentProps<typeof InputPrimitive>) {
  return (
    <InputPrimitive
      data-slot="input"
      className={cn(
        'h-9 w-full rounded-lg border border-input bg-background px-2 text-sm -outline-offset-1 placeholder:text-muted-foreground pointer-coarse:h-11 pointer-coarse:text-base',
        className,
      )}
      {...props}
    />
  )
}
