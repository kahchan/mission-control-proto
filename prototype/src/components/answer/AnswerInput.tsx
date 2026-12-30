import { cn } from 'cn'
import { useState } from 'react'
import { Player } from '@/components/answer/Player'
import { Recorder } from '@/components/answer/Recorder'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { useChanged } from '@/hooks/useChanged'
import type { useDraft } from '@/hooks/useDraft'
import type { useRecorder } from '@/hooks/useRecorder'
import { FADE_IN } from '@/lib/motion'
import { hasNoVoice, isBusy, MIN_MS } from '@/lib/recorderMachine'
import { getTake } from '@/lib/takes'

type AnswerInputProps = {
  takeKey: string
  recorder: ReturnType<typeof useRecorder>
  draft: ReturnType<typeof useDraft>
  writing: boolean
  recorded: boolean
  /** The length of the recording that is the answer. */
  ms: number
  onWriting: (writing: boolean) => void
  onSkip?: () => void
}

export function AnswerInput(props: AnswerInputProps) {
  const plays = !props.writing && props.recorded && !isBusy(props.recorder.state)
  const changed = useChanged(plays)
  // As high as the recorder, so that nothing below moves when the mode changes.
  return (
    <div className={cn('flex min-h-53 flex-col items-stretch gap-2', changed && plays && FADE_IN)}>
      {content(props)}
    </div>
  )
}

function content({
  takeKey,
  recorder,
  draft,
  writing,
  recorded,
  ms,
  onWriting,
  onSkip,
}: AnswerInputProps) {
  const { state } = recorder
  const problem = problemText(recorder)
  const type = () => {
    recorder.cancel()
    onWriting(true)
  }
  const retry = () => {
    onWriting(false)
    recorder.start()
  }

  if (writing) {
    return (
      <>
        {problem && <p role="status">{problem}</p>}
        <Textarea
          autoFocus={draft.draft === ''}
          aria-label="Your answer"
          value={draft.draft}
          onChange={(event) => draft.setDraft(event.target.value)}
          onBlur={draft.flush}
        />
        <div className="flex gap-6">
          {state === 'unsupported' && <CopyLink />}
          {(!hasNoVoice(state) || getTake(takeKey)) && (
            <Button variant="link" size="flush" onClick={() => onWriting(false)}>
              Talk instead
            </Button>
          )}
          {(state === 'blocked' || state === 'noMic') && (
            <Button variant="link" size="flush" onClick={retry}>
              Try the microphone again
            </Button>
          )}
          {onSkip && draft.draft.trim() === '' && (
            <Button variant="link" size="flush" onClick={onSkip}>
              Skip
            </Button>
          )}
        </div>
      </>
    )
  }

  if (recorded && !isBusy(state)) {
    return (
      <>
        {problem && (
          <p role="status">
            {problem}
            {getTake(takeKey) && ' Your last recording is still here.'}
          </p>
        )}
        {recorder.interrupted && <p role="status">The recording stopped early.</p>}
        <Player takeKey={takeKey} ms={ms} />
        <div className="flex gap-6">
          <Button variant="link" size="flush" onClick={recorder.start}>
            Record again
          </Button>
          <Button variant="link" size="flush" onClick={type}>
            Type instead
          </Button>
        </div>
      </>
    )
  }

  return <Recorder recorder={recorder} problem={problem} onType={type} onSkip={onSkip} />
}

function problemText({ state, elapsedMs }: ReturnType<typeof useRecorder>) {
  switch (state) {
    case 'blocked':
      return 'To talk, allow the microphone in your browser settings.'
    case 'noMic':
      return 'No microphone found.'
    case 'unsupported':
      return 'This browser cannot record.'
    case 'failed':
      return elapsedMs > 0 && elapsedMs < MIN_MS
        ? 'That was too short.'
        : 'The recording did not save.'
  }
}

function CopyLink() {
  const [copied, setCopied] = useState(false)
  return (
    <Button
      variant="link"
      size="flush"
      onClick={() => {
        navigator.clipboard?.writeText(location.href).then(
          () => setCopied(true),
          () => undefined,
        )
      }}
    >
      {copied ? 'Copied' : 'Copy the link for Safari or Chrome'}
    </Button>
  )
}
