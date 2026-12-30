import { TextField } from '@/components/layout/TextField'
import type { Problems } from '@/lib/forms'

/** The native date and time fields, for a new episode and for a move. */
export function RecordingFields({
  recordOn,
  time,
  today,
  errors,
}: {
  recordOn: string
  time: string
  today: string
  errors: Problems
}) {
  return (
    <>
      <TextField
        compact
        type="date"
        label="Recording date"
        name="recordOn"
        defaultValue={recordOn}
        min={today}
        error={errors.recordOn}
      />
      <TextField
        compact
        type="time"
        label="Time"
        name="time"
        defaultValue={time}
        error={errors.time}
      />
    </>
  )
}
