import { cn } from 'cn'
import { type ComponentProps, useId } from 'react'
import { Input } from '@/components/ui/input'

type TextFieldProps = ComponentProps<typeof Input> & {
  label: string
  error?: string
  /** The host's size. A guest's field is larger. */
  compact?: boolean
}

export function TextField({
  label,
  error,
  compact,
  // The host writes about other people, so the browser must not offer the host's own details.
  autoComplete = compact ? 'off' : undefined,
  ...input
}: TextFieldProps) {
  const id = useId()
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className={cn('font-medium', compact && 'text-sm')}>
        {label}
      </label>
      <Input
        id={id}
        autoComplete={autoComplete}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cn(!compact && 'h-13 px-4 text-base pointer-coarse:h-13')}
        {...input}
      />
      {error && (
        <span id={`${id}-error`} role="alert" className="text-sm font-medium text-destructive">
          {error}
        </span>
      )}
    </div>
  )
}
