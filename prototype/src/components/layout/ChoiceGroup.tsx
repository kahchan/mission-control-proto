import type { Ref } from 'react'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'

type ChoiceGroupProps<T extends string> = {
  label: string
  value: T | null
  options: { value: T; label: string }[]
  onChange: (value: T) => void
  missing: boolean
  firstRef?: Ref<HTMLElement>
}

export function ChoiceGroup<T extends string>({
  label,
  value,
  options,
  onChange,
  missing,
  firstRef,
}: ChoiceGroupProps<T>) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-medium">{label}</span>
        {missing && (
          <span role="alert" className="text-sm font-medium text-destructive">
            Choose one
          </span>
        )}
      </div>
      <RadioGroup
        aria-label={label}
        aria-invalid={missing}
        value={value ?? ''}
        onValueChange={(next) => onChange(next as T)}
      >
        {options.map((option, index) => (
          <label
            key={option.value}
            className="flex min-h-14 cursor-pointer items-center gap-2 rounded-xl p-4 font-medium inset-ring-1 inset-ring-input hover:bg-accent has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring has-data-checked:bg-background has-data-checked:inset-ring-2 has-data-checked:inset-ring-primary"
          >
            <RadioGroupItem value={option.value} ref={index === 0 ? firstRef : undefined} />
            {option.label}
          </label>
        ))}
      </RadioGroup>
    </div>
  )
}
