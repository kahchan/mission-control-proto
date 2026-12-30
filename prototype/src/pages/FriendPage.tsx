import { type ReactNode, useCallback, useState } from 'react'
import { FacilitatorPanel, useSecretTaps } from '@/components/layout/FacilitatorPanel'
import { ClosedLink } from '@/components/layout/ClosedLink'
import { FlowShell, type NavStep } from '@/components/layout/FlowShell'
import { MessageScreen } from '@/components/layout/MessageScreen'
import { Button } from '@/components/ui/button'
import { QuestionScreen } from '@/components/answer/QuestionScreen'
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
import { useInvite } from '@/hooks/useInvite'
import { useVisitorPage } from '@/hooks/useVisitorPage'
import { friendQuestions, testNote } from '@/lib/content'
import { formatDay, toIsoDay } from '@/lib/dates'
import { firstName, toReplies } from '@/lib/model'
import { parseLink } from '@/lib/personalLink'
import { ShowContext } from '@/lib/show'
import { deliver, friendInvite } from '@/lib/store'
import { clearTakes, shareTake } from '@/lib/takes'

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
  const [landing, setLanding] = useState(false)
  const [state, dispatch, reset] = usePersistentReducer(
    'poducer:friend',
    friendReducer,
    () => {
      const today = toIsoDay(new Date())
      const { ended, sent } = friendInvite(link, today)
      return seededFriend(link.key, today, link.at ?? ended, sent)
    },
    (raw): raw is FriendState => isFriendState(raw) && raw.link === link.key,
  )

  const { step } = state
  const { go, back } = useStepHistory<FriendStep>(
    step,
    useCallback((next) => dispatch({ type: 'goTo', step: next }), [dispatch]),
    useCallback((next: FriendStep) => guardStep(state, next), [state]),
  )

  const onSecretTap = useSecretTaps(useCallback(() => setPanel(true), []))
  const invite = useInvite(() => friendInvite(link, state.today))
  useVisitorPage(link.token, invite, reset)
  const { friend, guest, show } = invite
  const hostFirst = firstName(show.host)
  const questions = friendQuestions(guest)
  const day = formatDay(invite.recordOn)
  const takeKey = (q: 1 | 2) => `${link.key}:${q}`
  const tell = (type: 'opened' | 'declined' | 'reopened' | 'withdrawn') => {
    if (link.token) deliver({ type, token: link.token })
  }
  const send = () => {
    dispatch({ type: 'send' })
    setLanding(true)
    go('thanks')
    if (!link.token || !state.use) return
    deliver({
      type: 'story',
      token: link.token,
      replies: toReplies(state.answers, takeKey),
      use: state.use,
      credit: state.use === 'air' ? state.credit : null,
    })
    shareTake(takeKey(1))
    shareTake(takeKey(2))
  }

  const jump = (id: string) => {
    clearTakes()
    setRun((n) => n + 1)
    dispatch({ type: 'load', state: seededFriend(link.key, state.today, id) })
    go(id as FriendStep, { replace: true })
  }

  const closed = step === 'withdrawn' || step === 'declined'
  const title = `A story about ${guest}`
  const nav: NavStep[] = STEPS.slice(1, 6).map(({ id, label }, index, all) => ({
    label,
    current: id === step,
    done: !closed && all.findIndex((s) => s.id === step) > index,
    onSelect: !closed && guardStep(state, id) === id ? () => go(id) : undefined,
  }))

  const previous = PREVIOUS[step]
  const shell = (content: ReactNode, actions?: ReactNode) => (
    <FlowShell
      navTitle={title}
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
    if (invite.cancelled) return <ClosedLink title={title} onSecretTap={onSecretTap} />
    switch (step) {
      case 'message':
        return (
          <MessageScreen
            linkTitle={title}
            onOpenLink={() => {
              tell('opened')
              go(state.status === 'sent' ? 'thanks' : 'welcome')
            }}
            onFaceTap={onSecretTap}
          >
            {invite.words.map((words) => (
              <p key={words}>{words}</p>
            ))}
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
              tell('declined')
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
            note={q === 1 ? testNote(invite.connected) : undefined}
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
            onSend={send}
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
            landing={landing}
            onLanded={() => setLanding(false)}
            day={day}
            shell={shell}
            onChange={() => go('use')}
            onWithdraw={() => {
              clearTakes()
              dispatch({ type: 'withdraw' })
              tell('withdrawn')
              go('withdrawn', { replace: true })
            }}
          />
        )
      case 'withdrawn':
        return (
          <EndScreen
            title="Done. Your story is deleted."
            text={`${hostFirst} is told. ${guest} is not.`}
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
                  tell('reopened')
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
    <ShowContext value={show}>
      {screen()}
      {panel && (
        <FacilitatorPanel
          steps={STEPS}
          onJump={jump}
          onRestart={() => jump('message')}
          onClose={() => setPanel(false)}
        />
      )}
    </ShowContext>
  )
}
