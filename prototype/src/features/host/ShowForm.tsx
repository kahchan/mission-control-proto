import { cn } from 'cn'
import { useRef, useState } from 'react'
import { ShowArt } from '@/components/layout/ShowArt'
import { TextField } from '@/components/layout/TextField'
import { Button } from '@/components/ui/button'
import { useFormCheck } from '@/hooks/useFormCheck'
import { toArtwork } from '@/lib/artwork'
import { ignoreDoubleTap } from '@/lib/doubleTap'
import { checkShow } from '@/lib/forms'
import type { Show } from '@/lib/model'
import { ShowContext } from '@/lib/show'

const EMPTY_SHOW: Show = { name: '', host: '', studio: '', art: null }

type ShowFormProps = {
  /** Null before the show is set up. */
  show: Show | null
  submit: 'Continue' | 'Save'
  /** False when the browser did not keep it. */
  onSave: (show: Show) => boolean
}

/** The fields of a show, for the setup and for the settings. */
export function ShowForm({ show, submit, onSave }: ShowFormProps) {
  const given = show ?? EMPTY_SHOW
  const [art, setArt] = useState(given.art ?? null)
  // Only for the initials in the preview, so it follows on blur.
  const [name, setName] = useState(given.name)
  const [artError, setArtError] = useState(false)
  const [saved, setSaved] = useState<boolean | null>(null)
  const file = useRef<HTMLInputElement>(null)
  const chooseButton = useRef<HTMLButtonElement>(null)
  const save = (fields: Omit<Show, 'art'>) => {
    ignoreDoubleTap()
    setSaved(onSave({ ...fields, art }))
  }
  const { errors, onSubmit, onInput } = useFormCheck<'name' | 'host' | 'studio'>(checkShow, save)

  const choose = async (chosen: File) => {
    try {
      setArt(await toArtwork(chosen))
      setArtError(false)
      setSaved(null)
    } catch {
      setArtError(true)
    }
  }

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      onInput={(event) => {
        onInput(event)
        setSaved(null)
      }}
      className="flex flex-col items-start gap-6"
    >
      <div className="flex flex-col gap-6 self-stretch">
        <TextField
          compact
          label="Show name"
          name="name"
          defaultValue={given.name}
          onBlur={(event) => setName(event.target.value)}
          error={errors.name}
        />
        <TextField
          compact
          label="Your name"
          name="host"
          autoComplete="name"
          defaultValue={given.host}
          error={errors.host}
        />
        <TextField
          compact
          label="Studio address (optional)"
          name="studio"
          defaultValue={given.studio}
        />
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="pb-2 text-sm font-medium">Show artwork (optional)</legend>
        <div className="flex items-center gap-4">
          <ShowContext value={{ ...given, name, art }}>
            <ShowArt className={cn('size-16 text-lg', !art && !name.trim() && 'bg-muted')} />
          </ShowContext>
          <div className="flex flex-wrap gap-2">
            <Button
              ref={chooseButton}
              type="button"
              size="sm"
              variant="outline"
              onClick={() => file.current?.click()}
            >
              Choose an image
            </Button>
            {art && (
              <Button
                type="button"
                size="sm"
                variant="link"
                onClick={() => {
                  setArt(null)
                  setSaved(null)
                  chooseButton.current?.focus()
                }}
              >
                Remove
              </Button>
            )}
          </div>
        </div>
        <input
          ref={file}
          type="file"
          accept="image/*"
          aria-label="Show artwork"
          className="hidden"
          onChange={(event) => {
            const [chosen] = event.target.files ?? []
            // Emptied, so that the same file can be chosen again.
            event.target.value = ''
            if (chosen) void choose(chosen)
          }}
        />
        {artError && (
          <p role="alert" className="text-sm font-medium text-destructive">
            This file is not an image. Choose a JPG or PNG.
          </p>
        )}
      </fieldset>

      {/* A fixed width, so that "Saved" does not move anything. */}
      <Button type="submit" size="sm" className="w-36">
        {submit === 'Save' && saved ? 'Saved' : submit}
      </Button>
      {saved === false && (
        <p role="alert" className="text-sm font-medium text-destructive">
          This browser did not keep the change.
        </p>
      )}
      <span role="status" className="sr-only">
        {submit === 'Save' && saved ? 'Saved' : ''}
      </span>
    </form>
  )
}
