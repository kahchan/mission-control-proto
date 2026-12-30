import { useState } from 'react'
import { ChoiceGroup } from '@/components/layout/ChoiceGroup'
import { TextField } from '@/components/layout/TextField'
import { Button, LinkButton } from '@/components/ui/button'
import { RecordingFields } from '@/features/host/RecordingFields'
import { useFormCheck } from '@/hooks/useFormCheck'
import { MODE_LABEL } from '@/lib/content'
import { recordingDay } from '@/lib/dates'
import { ignoreDoubleTap } from '@/lib/doubleTap'
import { checkEpisode } from '@/lib/forms'
import type { Episode, Mode } from '@/lib/model'
import { newEpisode, RESEARCH_MS } from '@/lib/model'

const MODES = (['studio', 'online'] as const).map((value) => ({ value, label: MODE_LABEL[value] }))

export function NewEpisodeForm({
  today,
  first,
  onCreate,
}: {
  today: string
  /** The first episode has no list to go back to. */
  first: boolean
  onCreate: (episode: Episode) => void
}) {
  const [mode, setMode] = useState<Mode>('studio')
  const { errors, onSubmit, onInput } = useFormCheck<'guest' | 'about' | 'recordOn' | 'time'>(
    (given) => checkEpisode(given, today),
    ({ guest, about, recordOn, time }) => {
      ignoreDoubleTap()
      const at = Date.now()
      const given = { guest, about, recordOn, time, mode, researchReadyAt: at + RESEARCH_MS }
      onCreate(newEpisode(given, at))
    },
  )

  return (
    <form noValidate onSubmit={onSubmit} onInput={onInput} className="flex flex-col gap-6">
      <TextField compact label="Guest name" name="guest" error={errors.guest} />
      <TextField compact label="One link about them" name="about" />
      <RecordingFields recordOn={recordingDay(today)} time="10:00" today={today} errors={errors} />
      <div className="text-sm">
        <ChoiceGroup
          label="How do you record?"
          value={mode}
          options={MODES}
          onChange={setMode}
          missing={false}
        />
      </div>
      <div className="flex gap-2">
        <Button type="submit" size="sm">
          Create episode
        </Button>
        {!first && (
          <LinkButton href="#" size="sm" variant="link">
            Cancel
          </LinkButton>
        )}
      </div>
    </form>
  )
}
