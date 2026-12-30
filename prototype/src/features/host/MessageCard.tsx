import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { CopyButton } from '@/features/host/CopyButton'
import { Status } from '@/features/host/Status'
import { useDraft } from '@/hooks/useDraft'
import { statusText, timeAgo } from '@/lib/nextStep'
import { hostStore } from '@/lib/store'

type MessageCardProps = {
  token: string
  status: 'unsent' | 'copied' | 'opened'
  at: number
  now: number
  /** The recording moved after this went out. */
  outdated?: boolean
  words: string[]
  link: string
  /** False when another action on the page comes first. */
  filled: boolean
  onCopied: (token: string) => void
}

/** The finished message for one person: its status, the preview, and the copy and edit actions. */
export function MessageCard(props: MessageCardProps) {
  const { token, status, at, now, outdated, words, link, filled, onCopied } = props
  const [editing, setEditing] = useState(false)
  const unsent = status === 'unsent'
  // A message with an old date must go out again, so the host can correct it.
  const toSend = unsent || Boolean(outdated)
  const edits = editing && toSend

  const setMessage = (message: string | null) =>
    hostStore.dispatch({ type: 'setMessage', token, message })
  const text = words.join('\n\n')
  const { draft, setDraft, flush } = useDraft(text, (next) => setMessage(next.trim() || null))

  return (
    <div className="flex flex-col gap-4">
      <Status mark={status}>
        {statusText(status)}
        {!unsent && ` · ${timeAgo(at, now)}`}
      </Status>
      {outdated && <p className="text-sm">The date changed. Copy this again, and send it.</p>}
      <div className="flex flex-col rounded-xl bg-message p-4">
        {edits ? (
          <Textarea
            aria-label="Message"
            className="text-sm"
            autoFocus
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onBlur={() => {
              flush()
              // An empty text brings back the original, also when it was the original before.
              if (!draft.trim()) setDraft(text)
            }}
          />
        ) : (
          <div className="flex max-w-105 min-w-0 flex-col gap-2 rounded-xl bg-background p-4 text-sm">
            {words.map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
            <a
              href={link}
              target="_blank"
              rel="noopener"
              className="truncate text-signal underline underline-offset-4"
            >
              {link}
            </a>
          </div>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <CopyButton
          label={unsent ? 'Copy message' : 'Copy again'}
          text={`${text}\n\n${link}`}
          filled={toSend && filled}
          onCopied={() => {
            hostStore.dispatch({ type: 'copied', token, at: Date.now() })
            onCopied(token)
          }}
        />
        {toSend && (
          <Button size="sm" variant="link" onClick={() => setEditing(!editing)}>
            {editing ? 'Done' : 'Edit'}
          </Button>
        )}
        {edits && (
          <Button
            size="sm"
            variant="link"
            onClick={() => {
              setDraft(text)
              setMessage(null)
            }}
          >
            Use the original
          </Button>
        )}
      </div>
    </div>
  )
}
