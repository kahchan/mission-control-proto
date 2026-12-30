import { cn } from 'cn'
import { useEffect, useRef } from 'react'
import { flushSync } from 'react-dom'
import { Button } from '@/components/ui/button'
import { EpisodeMenu } from '@/features/host/EpisodeMenu'
import { NewDot, Status } from '@/features/host/Status'
import { useChanged } from '@/hooks/useChanged'
import { MODE_LABEL } from '@/lib/content'
import { formatDay, relativeDay, toIsoDay } from '@/lib/dates'
import { ignoreDoubleTap } from '@/lib/doubleTap'
import { routeHash } from '@/lib/hostRoute'
import { isNew } from '@/lib/model'
import type { Episode, Workspace } from '@/lib/model'
import { FADE_IN } from '@/lib/motion'
import { hostStore } from '@/lib/store'
import { answerCount, friendCount, hasNewFriend, nextStep, type Tab } from '@/lib/nextStep'

const STEP = 'flex h-9 max-w-full min-w-0 items-center self-start pointer-coarse:h-11'

export function EpisodeHeader({
  ws,
  episode,
  tab,
  friend,
  now,
}: {
  ws: Workspace
  episode: Episode
  tab: Tab
  /** The friend on screen, on the Friends tab. */
  friend: string | null
  now: number
}) {
  const step = nextStep(ws, episode, now)
  const answers = answerCount(episode)
  const friends = friendCount(episode)
  const tabs: { id: Tab; label: string; fresh?: boolean }[] = [
    { id: 'research', label: 'Research' },
    {
      id: 'answers',
      label: answers ? `Answers ${answers.given}` : 'Answers',
      fresh: isNew(ws, episode),
    },
    {
      id: 'friends',
      label: friends ? `Friends ${friends.answered} of ${friends.of}` : 'Friends',
      fresh: hasNewFriend(ws, episode),
    },
    { id: 'doc', label: 'Host doc' },
  ]

  // On a phone the tabs scroll sideways, so bring the current one into view.
  const current = useRef<HTMLAnchorElement>(null)
  useEffect(() => {
    current.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [tab])

  const today = toIsoDay(new Date(now))
  const title = useRef<HTMLHeadingElement>(null)
  const more = useRef<HTMLButtonElement>(null)
  const restore = () => {
    // The next step takes the place of "Restore", so a second tap must not follow it.
    ignoreDoubleTap()
    flushSync(() => hostStore.dispatch({ type: 'setCancelled', id: episode.id, cancelled: false }))
    more.current?.focus()
  }

  // Only news fades. Reading an answer also changes the step, and that is no news.
  const changed = useChanged(step.text)
  const arrived = changed && step.mark === 'new'
  const status = (
    <span key={step.text} className={cn('min-w-0', arrived && FADE_IN)}>
      <Status mark={step.mark}>{step.text}</Status>
    </span>
  )
  const here = tab === step.tab && (!step.friend || step.friend === friend)
  // On a phone an open friend is a page of its own, with only the guest's name above it.
  const under = tab === 'friends' && episode.friends.some((f) => f.token === friend)
  const away = under && 'max-lg:hidden'

  return (
    <header className="flex flex-col gap-6 print:hidden">
      <div className="flex flex-col gap-2">
        <div className="flex flex-col gap-1">
          {/* As high as the More button, which is not there for a cancelled episode. */}
          <div className="flex min-h-9 items-start justify-between gap-4 pointer-coarse:min-h-11">
            <h1
              ref={title}
              tabIndex={-1}
              className="min-w-0 text-xl font-semibold wrap-anywhere outline-none"
            >
              {episode.guest}
            </h1>
            {!episode.cancelled && (
              <div className={cn('flex', away)}>
                <EpisodeMenu episode={episode} today={today} buttonRef={more} titleRef={title} />
              </div>
            )}
          </div>
          <p className={cn('text-sm text-muted-foreground', away)}>
            {formatDay(episode.recordOn)}, {episode.time} · {MODE_LABEL[episode.mode]}
            {!episode.cancelled && ` · ${relativeDay(today, episode.recordOn)}`}
          </p>
        </div>
        {/* The same height as a link and as text, so the tabs do not move. */}
        {episode.cancelled ? (
          <div className={cn(STEP, 'gap-4', away)}>
            {status}
            <Button size="sm" variant="outline" onClick={restore}>
              Restore
            </Button>
          </div>
        ) : (
          // One element for both, or a change of tab would make the step fade in again.
          <a
            href={
              here
                ? undefined
                : routeHash({ episode: episode.id, tab: step.tab, friend: step.friend })
            }
            className={cn(STEP, !here && 'underline underline-offset-4', away)}
          >
            {status}
          </a>
        )}
      </div>
      <nav aria-label="Episode" className={cn('flex gap-6 overflow-x-auto border-b', away)}>
        {tabs.map(({ id, label, fresh }) => (
          <a
            key={id}
            ref={id === tab ? current : undefined}
            href={routeHash({ episode: episode.id, tab: id })}
            aria-current={id === tab ? 'page' : undefined}
            className="flex h-11 shrink-0 items-center gap-2 border-b-2 border-transparent text-sm font-medium whitespace-nowrap text-muted-foreground -outline-offset-2 aria-[current]:border-foreground aria-[current]:text-foreground"
          >
            {label}
            {fresh && <NewDot />}
          </a>
        ))}
      </nav>
    </header>
  )
}
