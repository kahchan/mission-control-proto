import { cn } from 'cn'
import { type ReactNode, useState } from 'react'
import { AnswerView } from '@/components/answer/AnswerView'
import { type Shell, StepTitle } from '@/components/layout/FlowShell'
import { Button, LinkButton } from '@/components/ui/button'
import { type GuestState, type GuestStep, hasChanges } from '@/features/guest/state'
import { calendarFile } from '@/lib/calendar'
import { GUEST_QUESTIONS, QUESTION_NUMBERS } from '@/lib/content'
import { formatDay } from '@/lib/dates'
import { firstName } from '@/lib/model'
import type { GuestSent, Mode, QuestionNumber } from '@/lib/model'
import { LAND, LAND_NEXT } from '@/lib/motion'
import { useShow } from '@/lib/show'

export function ThanksScreen({
  state,
  takeKey,
  landing,
  onLanded,
  onChange,
  onSend,
  onPack,
  shell,
}: {
  state: GuestState
  takeKey: (q: QuestionNumber) => string
  /** True when the guest comes here from a send, and not to look again. */
  landing: boolean
  onLanded: () => void
  onChange: (step: GuestStep) => void
  onSend: () => void
  onPack: () => void
  shell: Shell
}) {
  const { hostFirst } = useShow()
  const changed = hasChanges(state)
  const introduction = [state.name.trim(), state.intro.trim()].filter(Boolean).join(', ')

  return shell(
    <>
      <StepTitle className={cn(landing && LAND)}>
        {changed ? `Send the changes to ${hostFirst}?` : `Thank you, ${firstName(state.name)}.`}
      </StepTitle>
      <dl className={cn('flex flex-col divide-y', landing && LAND_NEXT)} onAnimationEnd={onLanded}>
        {QUESTION_NUMBERS.map((q) => (
          <Item
            key={q}
            term={GUEST_QUESTIONS[q].ask}
            label={`Change question ${q}`}
            onChange={() => onChange(`q${q}`)}
          >
            <AnswerView
              answer={state.answers[q]}
              takeKey={takeKey(q)}
              unsent={isUnsent(state, q)}
            />
          </Item>
        ))}
        <Item term="About you" label="Change about you" onChange={() => onChange('basics')}>
          {introduction}
        </Item>
        <Item
          term={`${hostFirst} keeps away from`}
          label="Change what to keep away from"
          onChange={() => onChange('away')}
        >
          {state.offLimits.trim() || 'Nothing comes to mind'}
        </Item>
        <Item term="People" label="Change the people" onChange={() => onChange('people')}>
          {state.people.map((p) => p.name).join(', ') || 'No names'}
          {state.adding?.name.trim() && (
            <span className="block">{state.adding.name.trim()} is not added yet</span>
          )}
        </Item>
      </dl>
      <p className={cn('text-sm text-muted-foreground', landing && LAND_NEXT)}>
        This was a test. Nothing left this device.
      </p>
    </>,
    changed ? (
      <>
        <Button size="lg" onClick={onSend}>
          Send the changes
        </Button>
        <Button variant="link" onClick={onPack}>
          See your prep pack
        </Button>
      </>
    ) : (
      <Button size="lg" onClick={onPack}>
        See your prep pack
      </Button>
    ),
  )
}

function isUnsent({ answers, sent }: GuestState, q: QuestionNumber): boolean {
  const [now, before] = [answers[q], sent?.answers[q]]
  return now?.kind === 'voice' && (before?.kind !== 'voice' || before.ms !== now.ms)
}

function Item({
  term,
  label,
  onChange,
  children,
}: {
  term: string
  label: string
  onChange: () => void
  children: ReactNode
}) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 py-4 first:pt-0 last:pb-0">
      <dt className="text-sm text-muted-foreground">{term}</dt>
      <dd className="col-start-1 wrap-break-word">{children}</dd>
      <dd className="col-start-2 row-span-2 row-start-1">
        <Button variant="link" size="flush" aria-label={label} onClick={onChange}>
          Change
        </Button>
      </dd>
    </div>
  )
}

export function PackScreen({
  sent,
  recordOn,
  time,
  mode,
  uid,
  onBack,
  shell,
}: {
  sent: GuestSent
  recordOn: string
  time: string
  mode: Mode
  uid: string
  onBack: () => void
  shell: Shell
}) {
  const { name: show, studio, hostFirst } = useShow()
  const [now] = useState(() => new Date())
  const online = mode === 'online'
  const file = calendarFile({
    day: recordOn,
    time,
    title: show,
    place: online ? 'Online' : studio || null,
    uid,
    now,
  })
  const topics = QUESTION_NUMBERS.filter(
    (q) => sent.answers[q] && sent.answers[q].kind !== 'skipped',
  )

  return shell(
    <>
      <StepTitle>Your recording with {hostFirst}</StepTitle>
      <dl className="flex flex-col divide-y">
        <Fact term="When">
          <span>
            {formatDay(recordOn)}, {time}
          </span>
          <LinkButton
            variant="link"
            size="flush"
            className="self-start"
            href={`data:text/calendar;charset=utf-8,${encodeURIComponent(file)}`}
            download="recording.ics"
          >
            Add to calendar
          </LinkButton>
        </Fact>
        <Fact term="Where">
          {online
            ? `${hostFirst} sends you a link.`
            : studio || `${hostFirst} sends you the address.`}
        </Fact>
        <Fact term="Bring">
          {online
            ? 'Headphones, and a quiet room.'
            : 'Nothing. The microphones and water are there.'}
        </Fact>
        {topics.length > 0 && (
          <Fact term="Stories to have ready">
            <ul className="flex flex-col gap-2">
              {topics.map((q) => (
                <li key={q}>{GUEST_QUESTIONS[q].topic}</li>
              ))}
            </ul>
          </Fact>
        )}
        {sent.offLimits && (
          <Fact term={`${hostFirst} keeps away from`}>
            <span className="wrap-break-word whitespace-pre-wrap">{sent.offLimits}</span>
          </Fact>
        )}
      </dl>
    </>,
    <Button variant="link" size="flush" className="lg:self-start" onClick={onBack}>
      Back to your answers
    </Button>,
  )
}

function Fact({ term, children }: { term: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1 py-4 first:pt-0 last:pb-0">
      <dt className="text-sm text-muted-foreground">{term}</dt>
      <dd className="flex flex-col">{children}</dd>
    </div>
  )
}
