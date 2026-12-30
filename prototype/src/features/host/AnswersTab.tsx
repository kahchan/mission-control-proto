import { cn } from 'cn'
import { MessageCard } from '@/features/host/MessageCard'
import { ReplyView } from '@/features/host/ReplyView'
import { Status } from '@/features/host/Status'
import { useChanged } from '@/hooks/useChanged'
import { useMarkSeen } from '@/hooks/useMarkSeen'
import { GUEST_QUESTIONS, QUESTION_NUMBERS } from '@/lib/content'
import { firstName } from '@/lib/model'
import type { Episode, Workspace } from '@/lib/model'
import { FADE_IN } from '@/lib/motion'
import { useShow } from '@/lib/show'
import { guestLink, guestWords, hostStore } from '@/lib/store'

export function AnswersTab({
  ws,
  episode,
  now,
  onCopied,
}: {
  ws: Workspace
  episode: Episode
  now: number
  onCopied: (token: string) => void
}) {
  const show = useShow()
  const fresh = useMarkSeen(ws, episode)
  const arrived = useChanged(episode.status === 'answered')
  const name = firstName(episode.guest)

  if (episode.status !== 'answered') {
    if (episode.cancelled) return <p className="text-sm">{name} has not answered.</p>
    return (
      <div className="max-w-140">
        <MessageCard
          token={episode.token}
          status={episode.status}
          at={episode.at}
          now={now}
          outdated={episode.outdated}
          words={guestWords(show, episode)}
          link={guestLink(show, episode)}
          filled
          onCopied={onCopied}
        />
      </div>
    )
  }

  return (
    <div className={cn('flex max-w-140 flex-col gap-8 text-sm', arrived && FADE_IN)}>
      <div className="flex flex-col gap-4">
        {fresh && <Status mark="new">New</Status>}
        <ul className="flex flex-col divide-y">
          {QUESTION_NUMBERS.map((q) => (
            <li key={q} className="flex flex-col gap-2 py-4 first:pt-0">
              <h2 className="font-medium">{GUEST_QUESTIONS[q].ask}</h2>
              <ReplyView
                reply={episode.replies[q]}
                name={name}
                onNote={(note) =>
                  hostStore.dispatch({ type: 'setNote', token: episode.token, q, note })
                }
              />
            </li>
          ))}
        </ul>
      </div>
      <section className="flex flex-col gap-2">
        <h2 className="font-medium">Keep away from</h2>
        <p>{episode.offLimits || 'Nothing'}</p>
      </section>
      <section className="flex flex-col gap-2">
        <h2 className="font-medium">
          How {show.hostFirst} introduces {name}
        </h2>
        <p>{episode.intro || 'Not given'}</p>
      </section>
    </div>
  )
}
