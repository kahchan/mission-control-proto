import { cn } from 'cn'
import { type ReactNode, useRef, useState } from 'react'
import { AnswerView } from '@/components/answer/AnswerView'
import { ChoiceGroup } from '@/components/layout/ChoiceGroup'
import { type Shell, StepTitle } from '@/components/layout/FlowShell'
import { HostByline } from '@/components/layout/ShowArt'
import { AlertDialog, AlertDialogContent, AlertDialogTrigger } from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import type { FriendState } from '@/features/friend/state'
import { useChanged } from '@/hooks/useChanged'
import { FADE_IN, LAND, LAND_NEXT } from '@/lib/motion'
import { useShow } from '@/lib/show'

export function WelcomeScreen({
  guest,
  onStart,
  onDecline,
  shell,
}: {
  guest: string
  onStart: () => void
  onDecline: () => void
  shell: Shell
}) {
  const { hostFirst } = useShow()
  const facts = [
    'Two short questions. Talk or type.',
    `${guest} does not hear it before the show.`,
    `You choose what ${hostFirst} can say on air.`,
  ]

  return shell(
    <>
      <HostByline />
      <StepTitle>
        Will you tell {hostFirst} a story about {guest}?
      </StepTitle>
      <ul className="flex flex-col divide-y">
        {facts.map((fact) => (
          <li key={fact} className="py-4 first:pt-0">
            {fact}
          </li>
        ))}
      </ul>
    </>,
    <>
      <Button size="lg" onClick={onStart}>
        Start
      </Button>
      <Button variant="link" onClick={onDecline}>
        No thanks
      </Button>
    </>,
  )
}

export function UseScreen({
  state,
  onUse,
  onCredit,
  onSend,
  shell,
}: {
  state: FriendState
  onUse: (use: 'air' | 'background') => void
  onCredit: (credit: 'name' | 'friend') => void
  onSend: () => void
  shell: Shell
}) {
  const { hostFirst } = useShow()
  const [tried, setTried] = useState(false)
  const firstUse = useRef<HTMLElement>(null)
  const firstCredit = useRef<HTMLElement>(null)
  const onAir = state.use === 'air'
  const chosen = useChanged(onAir)
  const needsCredit = onAir && !state.credit

  const send = () => {
    if (state.use && !needsCredit) return onSend()
    setTried(true)
    ;(state.use ? firstCredit : firstUse).current?.focus()
  }

  return shell(
    <>
      <StepTitle>How can {hostFirst} use it?</StepTitle>
      <div className="flex flex-col gap-8">
        <ChoiceGroup
          label="Your story"
          value={state.use}
          missing={tried && !state.use}
          firstRef={firstUse}
          onChange={onUse}
          options={[
            { value: 'air', label: `${hostFirst} can tell it on air` },
            { value: 'background', label: `Only for ${hostFirst}, not on air` },
          ]}
        />
        {onAir && (
          <div className={cn(chosen && FADE_IN, chosen && 'motion-safe:slide-in-from-top-2')}>
            <ChoiceGroup
              label="Your name"
              value={state.credit}
              missing={tried && needsCredit}
              firstRef={firstCredit}
              onChange={onCredit}
              options={[
                { value: 'name', label: 'Say my name' },
                { value: 'friend', label: 'Say “a friend”' },
              ]}
            />
          </div>
        )}
      </div>
    </>,
    <Button size="lg" onClick={send}>
      Send to {hostFirst}
    </Button>,
  )
}

export function ThanksScreen({
  friend,
  state,
  questions,
  takeKey,
  day,
  guest,
  landing,
  onLanded,
  onChange,
  onWithdraw,
  shell,
}: {
  friend: string
  state: FriendState
  questions: Record<1 | 2, string>
  takeKey: (q: 1 | 2) => string
  day: string
  guest: string
  /** True when the friend comes here from a send, and not to look again. */
  landing: boolean
  onLanded: () => void
  onChange: () => void
  onWithdraw: () => void
  shell: Shell
}) {
  const { hostFirst } = useShow()
  const use =
    state.use === 'background'
      ? `Only for ${hostFirst}, not on air`
      : state.credit === 'name'
        ? 'On air, with your name'
        : 'On air, from “a friend”'

  return shell(
    <>
      <div className={cn('flex flex-col gap-2', landing && LAND)}>
        <StepTitle>
          Thanks, {friend}. {hostFirst} has your story.
        </StepTitle>
        <p>
          {hostFirst} and {guest} record on {day}.
        </p>
      </div>
      <dl className={cn('flex flex-col divide-y', landing && LAND_NEXT)} onAnimationEnd={onLanded}>
        {([1, 2] as const).map((q) => (
          <div key={q} className="flex flex-col gap-1 py-4 first:pt-0 last:pb-0">
            <dt className="text-sm text-muted-foreground">{questions[q]}</dt>
            <dd>
              <AnswerView answer={state.answers[q]} takeKey={takeKey(q)} />
            </dd>
          </div>
        ))}
        <div className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 pt-4">
          <dt className="text-sm text-muted-foreground">How {hostFirst} can use it</dt>
          <dd className="col-start-1">{use}</dd>
          <dd className="col-start-2 row-span-2 row-start-1">
            <Button
              variant="link"
              size="flush"
              aria-label="Change how it is used"
              onClick={onChange}
            >
              Change
            </Button>
          </dd>
        </div>
      </dl>
      <AlertDialog>
        <AlertDialogTrigger
          render={
            <Button
              variant="link"
              size="flush"
              className={cn('self-start', landing && LAND_NEXT)}
            />
          }
        >
          Take my story back
        </AlertDialogTrigger>
        <AlertDialogContent
          title="Take your story back?"
          description={`It is deleted, and ${hostFirst} is told. ${guest} is not.`}
          cancel="Keep it"
        >
          <Button variant="destructive" onClick={onWithdraw}>
            Take it back
          </Button>
        </AlertDialogContent>
      </AlertDialog>
      <p className={cn('text-sm text-muted-foreground', landing && LAND_NEXT)}>
        This was a test. Nothing left this device.
      </p>
    </>,
  )
}

export function EndScreen({
  title,
  text,
  actions,
  shell,
}: {
  title: string
  text: string
  actions?: ReactNode
  shell: Shell
}) {
  return shell(
    <div className="flex flex-col gap-2">
      <StepTitle>{title}</StepTitle>
      <p>{text}</p>
    </div>,
    actions,
  )
}
