import { Ellipsis } from 'lucide-react'
import { type Ref, type RefObject, useRef, useState } from 'react'
import { AlertDialog, AlertDialogContent } from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { ACTIONS } from '@/components/ui/modal'
import { Menu, MenuContent, MenuItem, MenuTrigger } from '@/components/ui/menu'
import { RecordingFields } from '@/features/host/RecordingFields'
import { useFormCheck } from '@/hooks/useFormCheck'
import { ignoreDoubleTap } from '@/lib/doubleTap'
import { checkRecording } from '@/lib/forms'
import { firstName, hasOwnDate, sentCount } from '@/lib/model'
import type { Episode } from '@/lib/model'
import { hostStore } from '@/lib/store'

type EpisodeMenuProps = {
  episode: Episode
  today: string
  buttonRef: RefObject<HTMLButtonElement | null>
  /** Where the focus goes after a cancel, because the menu goes away with it. */
  titleRef: RefObject<HTMLElement | null>
}

/** The "More" button of an episode, with its two actions. */
export function EpisodeMenu({ episode, today, buttonRef, titleRef }: EpisodeMenuProps) {
  const [dialog, setDialog] = useState<'move' | 'cancel' | null>(null)
  const cancelled = useRef(false)
  const close = () => setDialog(null)
  const sent = sentCount(episode)
  const about = [
    sent > 0 &&
      `Links stay the same and show the new date. ${sent === 1 ? '1 person has' : `${sent} people have`} a message with the old date.`,
    hasOwnDate(episode) && 'Check the date in the messages that you changed.',
  ]
  const show = (which: 'move' | 'cancel') => {
    // The second tap of a double tap on the menu must not press a button in the dialog.
    ignoreDoubleTap()
    setDialog(which)
  }

  return (
    <>
      <Menu>
        <MenuTrigger
          ref={buttonRef as Ref<HTMLButtonElement>}
          render={<Button size="icon" variant="outline" />}
          aria-label="More"
        >
          <Ellipsis />
        </MenuTrigger>
        <MenuContent>
          <MenuItem onClick={() => show('move')}>Move the recording</MenuItem>
          <MenuItem onClick={() => show('cancel')}>Cancel the episode</MenuItem>
        </MenuContent>
      </Menu>

      <Dialog open={dialog === 'move'} onOpenChange={close}>
        <DialogContent
          title="Move the recording"
          description={about.filter(Boolean).join(' ')}
          finalFocus={buttonRef}
        >
          <MoveForm episode={episode} today={today} onDone={close} />
        </DialogContent>
      </Dialog>

      <AlertDialog open={dialog === 'cancel'} onOpenChange={close}>
        <AlertDialogContent
          title={`Cancel ${firstName(episode.guest)}’s episode?`}
          description="Every link closes. You can restore the episode later."
          cancel="Keep it"
          finalFocus={() => (cancelled.current ? titleRef.current : buttonRef.current)}
        >
          <Button
            variant="destructive"
            onClick={() => {
              ignoreDoubleTap()
              cancelled.current = true
              close()
              hostStore.dispatch({ type: 'setCancelled', id: episode.id, cancelled: true })
            }}
          >
            Cancel the episode
          </Button>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}

function MoveForm({
  episode,
  today,
  onDone,
}: {
  episode: Episode
  today: string
  onDone: () => void
}) {
  const { errors, onSubmit, onInput } = useFormCheck<'recordOn' | 'time'>(
    (given) => checkRecording(given, today),
    (given) => {
      ignoreDoubleTap()
      hostStore.dispatch({ type: 'moveEpisode', id: episode.id, ...given })
      onDone()
    },
  )

  return (
    <form noValidate onSubmit={onSubmit} onInput={onInput} className="flex flex-col gap-6">
      <RecordingFields
        recordOn={episode.recordOn}
        time={episode.time}
        today={today}
        errors={errors}
      />
      <div className={ACTIONS}>
        <Button type="submit">Move</Button>
        <Button type="button" variant="outline" onClick={onDone}>
          Keep the date
        </Button>
      </div>
    </form>
  )
}
