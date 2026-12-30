import { Player } from '@/components/answer/Player'
import { Textarea } from '@/components/ui/textarea'
import { useDraft } from '@/hooks/useDraft'
import { useTake } from '@/hooks/useTake'
import { formatClock } from '@/lib/clock'
import type { Reply } from '@/lib/model'

type Voice = Extract<Reply, { kind: 'voice' }>

type ReplyViewProps = {
  reply: Reply | undefined
  /** Whose answer it is, for the labels of the player. */
  name: string
  onNote: (note: string) => void
}

/** One answer as the host reads or hears it. */
export function ReplyView({ reply, name, onNote }: ReplyViewProps) {
  if (!reply) return <p className="text-muted-foreground">Skipped</p>
  if (reply.kind === 'voice' && reply.take) {
    return <Recording reply={reply} take={reply.take} name={name} onNote={onNote} />
  }
  return (
    <div className="flex flex-col gap-1">
      <p>{reply.kind === 'text' ? reply.text : reply.heard}</p>
      <p className="text-muted-foreground">
        {reply.kind === 'text' ? 'Typed' : `Voice · ${formatClock(reply.ms)}`}
      </p>
    </div>
  )
}

function Recording({
  reply,
  take,
  name,
  onNote,
}: {
  reply: Voice
  take: string
  name: string
  onNote: (note: string) => void
}) {
  const audio = useTake(take, reply.ms)
  const { draft, setDraft, flush } = useDraft(reply.note, onNote)

  return (
    <div className="flex flex-col gap-4">
      {audio ? (
        <Player takeKey={take} ms={reply.ms} label={`${name}’s answer`} />
      ) : (
        <p className="text-muted-foreground">
          Voice · {formatClock(reply.ms)}. The recording is gone: its page is closed.
        </p>
      )}
      <label className="flex flex-col gap-2 font-medium">
        What did you hear?
        <Textarea
          className="min-h-16 text-sm font-normal"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={flush}
        />
      </label>
    </div>
  )
}
