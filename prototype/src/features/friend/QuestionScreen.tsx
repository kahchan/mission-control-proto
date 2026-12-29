import { type ReactNode, useState } from 'react'
import { AnswerInput } from '@/components/answer/AnswerInput'
import { StepTitle } from '@/components/layout/FlowShell'
import { Button } from '@/components/ui/button'
import type { Answer } from '@/features/friend/state'
import { useDraft } from '@/hooks/useDraft'
import { useRecorder } from '@/hooks/useRecorder'
import { hasNoVoice, isBusy } from '@/lib/recorderMachine'
import { getTake } from '@/lib/takes'

type QuestionScreenProps = {
  question: string
  takeKey: string
  answer: Answer | undefined
  note?: string
  onAnswer: (answer: Answer) => void
  onNext: () => void
  onSkip?: () => void
  shell: (content: ReactNode, actions: ReactNode) => ReactNode
}

export function QuestionScreen({
  question,
  takeKey,
  answer,
  note,
  onAnswer,
  onNext,
  onSkip,
  shell,
}: QuestionScreenProps) {
  const [typing, setTyping] = useState(answer?.kind === 'text')
  // Kept apart from the answer, so that a switch to voice does not lose the text.
  const [text, setText] = useState(answer?.kind === 'text' ? answer.text : '')
  const recorder = useRecorder(takeKey, (ms) => onAnswer({ kind: 'voice', ms }))
  const draft = useDraft(text, (next) => {
    setText(next)
    if (next.trim() || answer?.kind === 'text') onAnswer({ kind: 'text', text: next })
  })

  const recorded = answer?.kind === 'voice'
  const writing = typing || (hasNoVoice(recorder.state) && !recorded)
  const ready = writing ? draft.draft.trim() !== '' : recorded && !isBusy(recorder.state)

  const changeMode = (next: boolean) => {
    draft.flush()
    const take = getTake(takeKey)
    if (next && text.trim()) onAnswer({ kind: 'text', text })
    if (!next && take) onAnswer({ kind: 'voice', ms: take.ms })
    setTyping(next)
  }

  return shell(
    <>
      <StepTitle>{question}</StepTitle>
      <AnswerInput
        takeKey={takeKey}
        recorder={recorder}
        draft={draft}
        writing={writing}
        recorded={recorded}
        onWriting={changeMode}
        onSkip={
          onSkip &&
          (() => {
            recorder.cancel()
            onSkip()
          })
        }
      />
      {note && <p className="text-sm text-muted-foreground">{note}</p>}
    </>,
    <Button
      size="lg"
      disabled={!ready}
      onClick={() => {
        if (writing) draft.flush()
        onNext()
      }}
    >
      Next
    </Button>,
  )
}
