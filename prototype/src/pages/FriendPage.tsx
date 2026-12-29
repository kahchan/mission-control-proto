import { type ReactNode, useCallback, useEffect, useState } from 'react'
import { FacilitatorPanel, useSecretTaps } from '@/components/layout/FacilitatorPanel'
import { FlowShell, type NavStep } from '@/components/layout/FlowShell'
import { MessageScreen } from '@/components/layout/MessageScreen'
import { Button } from '@/components/ui/button'
import { QuestionScreen } from '@/features/friend/QuestionScreen'
import { EndScreen, ThanksScreen, UseScreen, WelcomeScreen } from '@/features/friend/screens'
import {
  friendReducer,
  type FriendState,
  type FriendStep,
  guardStep,
  isFriendState,
  seededFriend,
} from '@/features/friend/state'
import { usePersistentReducer } from '@/hooks/usePersistentReducer'
import { useStepHistory } from '@/hooks/useStepHistory'
import { friendQuestions, SHOW } from '@/lib/content'
import { formatDay, recordingDay, toIsoDay } from '@/lib/dates'
import { parseLink } from '@/lib/personalLink'
import { clearTakes } from '@/lib/takes'

const STEPS: { id: FriendStep; label: string }[] = [
  { id: 'message', label: 'Message' },
  { id: 'welcome', label: 'Welcome' },
  { id: 'q1', label: 'Question 1' },
  { id: 'q2', label: 'Question 2' },
  { id: 'use', label: 'How it is used' },
  { id: 'thanks', label: 'Done' },
  { id: 'withdrawn', label: 'Took it back' },
  { id: 'declined', label: 'Said no' },
]

const PREVIOUS: Partial<Record<FriendStep, FriendStep>> = {
  welcome: 'message',
  q1: 'welcome',
  q2: 'q1',
  use: 'q2',
}

export default function FriendPage() {
  const [link] = useState(() => parseLink(location.hash))
  const [run, setRun] = useState(0)
  const [panel, setPanel] = useState(link.panel)
  const [state, dispatch, reset] = usePersistentReducer(
    'poducer:friend',
    friendReducer,
    () => seededFriend(link.key, toIsoDay(new Date()), link.at),
    (raw): raw is FriendState => isFriendState(raw) && raw.link === link.key,
  )

  const { step } = state
  const { go, back } = useStepHistory<FriendStep>(
    step,
    useCallback((next) => dispatch({ type: 'goTo', step: next }), [dispatch]),
    useCallback((next: FriendStep) => guardStep(state, next), [state]),
  )

  // A second link opened in the same tab changes only the hash, which does not reload the page.
  useEffect(() => {
    const reload = () => {
      reset()
      location.reload()
    }
    addEventListener('hashchange', reload)
    return () => removeEventListener('hashchange', reload)
  }, [reset])

  const onSecretTap = useSecretTaps(useCallback(() => setPanel(true), []))
  const { friend, guest } = link
  const questions = friendQuestions(guest)
  const day = formatDay(recordingDay(state.today))
  const takeKey = (q: 1 | 2) => `friend:${link.key}:${q}`

  const jump = (id: string) => {
    clearTakes()
    setRun((n) => n + 1)
    dispatch({ type: 'load', state: seededFriend(link.key, state.today, id) })
    go(id as FriendStep, { replace: true })
  }

  const closed = step === 'withdrawn' || step === 'declined'
  const nav: NavStep[] = STEPS.slice(1, 6).map(({ id, label }, index, all) => ({
    label,
    current: id === step,
    done: !closed && all.findIndex((s) => s.id === step) > index,
    onSelect: !closed && guardStep(state, id) === id ? () => go(id) : undefined,
  }))

  const previous = PREVIOUS[step]
  const shell = (content: ReactNode, actions?: ReactNode) => (
    <FlowShell
      navTitle={`A story about ${guest}`}
      steps={nav}
      counter={step === 'q1' ? '1 of 2' : step === 'q2' ? '2 of 2' : undefined}
      onBack={previous && (() => back(previous))}
      onSecretTap={onSecretTap}
      actions={actions}
    >
      {content}
    </FlowShell>
  )

  const screen = () => {
    switch (step) {
      case 'message':
        return (
          <MessageScreen
            linkTitle={`A story about ${guest}`}
            onOpenLink={() => go('welcome')}
            onFaceTap={onSecretTap}
          >
            <p>
              Hi {friend}. {guest} is a guest on my podcast, {SHOW.name}, and gave me your name. We
              record on {day}.
            </p>
            <p>
              Will you tell me one story about {guest}? Two questions, about two minutes. {guest}{' '}
              won’t hear it before the show.
            </p>
            <p>{SHOW.hostFirst}</p>
          </MessageScreen>
        )
      case 'welcome':
        return (
          <WelcomeScreen
            guest={guest}
            shell={shell}
            onStart={() => go('q1')}
            onDecline={() => {
              clearTakes()
              dispatch({ type: 'decline' })
              go('declined')
            }}
          />
        )
      case 'q1':
      case 'q2': {
        const q = step === 'q1' ? 1 : 2
        const next = step === 'q1' ? 'q2' : 'use'
        return (
          <QuestionScreen
            key={`${run}:${step}`}
            question={questions[q]}
            takeKey={takeKey(q)}
            answer={state.answers[q]}
            note={
              q === 1
                ? 'Test version. Your answers stay on this device and go when you close the page.'
                : undefined
            }
            shell={shell}
            onAnswer={(answer) => dispatch({ type: 'answer', q, answer })}
            onNext={() => go(next)}
            onSkip={
              q === 2
                ? () => {
                    dispatch({ type: 'answer', q, answer: { kind: 'skipped' } })
                    go('use')
                  }
                : undefined
            }
          />
        )
      }
      case 'use':
        return (
          <UseScreen
            state={state}
            shell={shell}
            onUse={(use) => dispatch({ type: 'setUse', use })}
            onCredit={(credit) => dispatch({ type: 'setCredit', credit })}
            onSend={() => {
              dispatch({ type: 'send' })
              go('thanks')
            }}
          />
        )
      case 'thanks':
        return (
          <ThanksScreen
            friend={friend}
            guest={guest}
            state={state}
            questions={questions}
            takeKey={takeKey}
            day={day}
            shell={shell}
            onChange={() => go('use')}
            onWithdraw={() => {
              clearTakes()
              dispatch({ type: 'withdraw' })
              go('withdrawn', { replace: true })
            }}
          />
        )
      case 'withdrawn':
        return (
          <EndScreen
            title="Done. Your story is deleted."
            text={`${SHOW.hostFirst} is told. ${guest} is not.`}
            shell={shell}
          />
        )
      case 'declined':
        return (
          <EndScreen
            title="No problem."
            text={`This link is closed. ${guest} is not told.`}
            shell={shell}
            actions={
              <Button
                variant="link"
                size="flush"
                onClick={() => {
                  dispatch({ type: 'reopen' })
                  go('welcome', { replace: true })
                }}
              >
                I tapped this by mistake
              </Button>
            }
          />
        )
    }
  }

  return (
    <>
      {screen()}
      {panel && (
        <FacilitatorPanel
          steps={STEPS}
          onJump={jump}
          onRestart={() => jump('message')}
          onClose={() => setPanel(false)}
        />
      )}
    </>
  )
}
