import { useState } from 'react'

/** True after `value` changes on an open page, so that what the page opens with does not move. */
export function useChanged(value: string | boolean): boolean {
  const [last, setLast] = useState({ value, changed: false })
  if (last.value !== value) setLast({ value, changed: true })
  return last.changed
}
