import { Player } from '@/components/answer/Player'
import { useTake } from '@/hooks/useTake'
import { formatClock } from '@/lib/clock'
import type { Answer } from '@/lib/model'

type AnswerViewProps = {
  answer: Answer | undefined
  takeKey: string
  /** True for a recording that the host does not have yet. */
  unsent?: boolean
}

/** An answer as the person who gave it reads or hears it. */
export function AnswerView({ answer, takeKey, unsent }: AnswerViewProps) {
  if (answer?.kind === 'voice') {
    return <Recording takeKey={takeKey} ms={answer.ms} unsent={unsent} />
  }
  if (answer?.kind === 'text') {
    return <p className="wrap-break-word whitespace-pre-wrap">{answer.text}</p>
  }
  return <p className="text-muted-foreground">Skipped</p>
}

// The host has a sent recording, so a page without the audio only says what it was.
function Recording({ takeKey, ms, unsent }: { takeKey: string; ms: number; unsent?: boolean }) {
  const take = useTake(takeKey, ms)
  if (!take && !unsent) return <p>Voice · {formatClock(ms)}</p>
  return <Player takeKey={takeKey} ms={ms} />
}
