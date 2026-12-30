import { type FormEvent, useState } from 'react'
import { flushSync } from 'react-dom'
import type { Problems } from '../lib/forms.ts'

/**
 * A form that reads its fields on submit. With a problem, the first wrong field gets the focus and
 * each wrong field its message.
 */
export function useFormCheck<K extends string>(
  check: (given: Record<K, string>) => Problems,
  send: (given: Record<K, string>) => void,
) {
  const [errors, setErrors] = useState<Problems>({})
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const given = Object.fromEntries(
      Array.from(new FormData(form), ([key, value]) => [key, String(value).trim()]),
    ) as Record<K, string>
    const problems = check(given)
    flushSync(() => setErrors(problems))
    const [first] = Object.keys(problems)
    if (first) (form.elements.namedItem(first) as HTMLElement).focus()
    else send(given)
  }
  // A message goes when its field is changed, so it never contradicts what is in the field.
  const onInput = (event: FormEvent<HTMLFormElement>) => {
    const { name } = event.target as HTMLInputElement
    if (!errors[name]) return
    setErrors((now) => Object.fromEntries(Object.entries(now).filter(([key]) => key !== name)))
  }
  return { errors, onSubmit, onInput }
}
