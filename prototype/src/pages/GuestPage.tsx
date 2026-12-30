import { type ReactNode, useCallback, useState } from 'react'
import { QuestionScreen } from '@/components/answer/QuestionScreen'
import { ClosedLink } from '@/components/layout/ClosedLink'
import { FacilitatorPanel, useSecretTaps } from '@/components/layout/FacilitatorPanel'
import { FlowShell, type NavStep } from '@/components/layout/FlowShell'
import { MessageScreen } from '@/components/layout/MessageScreen'
import { PackScreen, ThanksScreen } from '@/features/guest/AfterScreens'
import { PeopleScreen } from '@/features/guest/PeopleScreen'
import { AwayScreen, BasicsScreen } from '@/features/guest/screens'
import {
  guardStep,
  guestReducer,
  type GuestState,
  type GuestStep,
  isGuestState,
  seededGuest,
  toSend,
} from '@/features/guest/state'
import { useInvite } from '@/hooks/useInvite'
import { usePersistentReducer } from '@/hooks/usePersistentReducer'
import { useStepHistory } from '@/hooks/useStepHistory'
import { useVisitorPage } from '@/hooks/useVisitorPage'
import { EXAMPLE_ANSWER, GUEST_QUESTIONS, QUESTION_NUMBERS, testNote } from '@/lib/content'
import { toIsoDay } from '@/lib/dates'
import { ignoreDoubleTap } from '@/lib/doubleTap'
import { firstName, toReplies } from '@/lib/model'
import type { QuestionNumber } from '@/lib/model'
import { parseLink } from '@/lib/personalLink'
import { ShowContext } from '@/lib/show'
import { deliver, guestInvite } from '@/lib/store'
import { clearTakes, shareTake } from '@/lib/takes'

const STEPS: { id: GuestStep; label: string }[] = [
  { id: 'message', label: 'Message' },
  { id: 'basics', label: 'About you' },
  ...QUESTION_NUMBERS.map((q) => ({ id: `q${q}` as const, label: `Question ${q}` })),
  { id: 'away', label: 'Keep away from' },
  { id: 'people', label: 'People' },
  { id: 'thanks', label: 'Done' },
  { id: 'pack', label: 'Prep pack' },
]
const NAV = STEPS.slice(1, -1)

export default function GuestPage() {
  const [link] = useState(() => parseLink(location.hash))
  const [run, setRun] = useState(0)
  const [panel, setPanel] = useState(link.panel)
  const [landing, setLanding] = useState(false)

  const seed = (today: string, at: string | null, returning: boolean) => {
    const invite = guestInvite(link, today)
    const basics = { name: invite.fullName, intro: invite.intro }
    return seededGuest(link.key, today, at, basics, returning ? invite.sent : null)
  }
  const [state, dispatch, reset] = usePersistentReducer(
    'poducer:guest',
    guestReducer,
    () => seed(toIsoDay(new Date()), link.at, true),
    (raw): raw is GuestState => isGuestState(raw) && raw.link === link.key,
  )

  const { step } = state
  const { go, back } = useStepHistory<GuestStep>(
    step,
    useCallback((next) => dispatch({ type: 'goTo', step: next }), [dispatch]),
    useCallback((next: GuestStep) => guardStep(state, next), [state]),
  )

  const onSecretTap = useSecretTaps(useCallback(() => setPanel(true), []))
  const invite = useInvite(() => guestInvite(link, state.today))
  useVisitorPage(link.token, invite, reset)
  const { show } = invite
  const hostFirst = firstName(show.host)
  // After a send, a step is opened to change one thing, and goes back to the thanks page.
  const editing = state.sent !== null
  const takeKey = (q: QuestionNumber) => `guest:${link.key}:${q}`
  const advance = (next: GuestStep) => go(editing ? 'thanks' : next)

  const send = () => {
    if (!state.name.trim()) return go('basics')
    dispatch({ type: 'send' })
    setLanding(step !== 'thanks')
    if (step === 'thanks') {
      // The step does not change, so the step history does neither of these.
      ignoreDoubleTap()
      document.querySelector('h1')?.focus({ preventScroll: true })
    }
    go('thanks')
    if (!link.token) return
    const { name, intro, answers, offLimits, people, notMine } = toSend(state)
    deliver({
      type: 'intake',
      token: link.token,
      guest: name,
      intro,
      replies: toReplies(answers, takeKey),
      offLimits,
      people,
      notMine,
    })
    QUESTION_NUMBERS.forEach((q) => answers[q]?.kind === 'voice' && shareTake(takeKey(q)))
  }

  const jump = (id: string) => {
    clearTakes()
    setRun((n) => n + 1)
    dispatch({ type: 'load', state: seed(state.today, id, false) })
    go(id as GuestStep, { replace: true })
  }

  const at = step === 'pack' ? 'thanks' : step
  const title = `Your recording with ${hostFirst}`
  const nav: NavStep[] = NAV.map(({ id, label }, index) => ({
    label,
    current: id === at,
    done: NAV.findIndex((s) => s.id === at) > index,
    onSelect: guardStep(state, id) === id ? () => go(id) : undefined,
  }))

  const previous: GuestStep | undefined =
    step === 'message' || step === 'thanks'
      ? undefined
      : step === 'pack' || editing
        ? 'thanks'
        : STEPS[STEPS.findIndex((s) => s.id === step) - 1].id
  const question = QUESTION_NUMBERS.find((q) => step === `q${q}`)
  const shell = (content: ReactNode, actions?: ReactNode, onBack?: () => void) => (
    <FlowShell
      navTitle={title}
      steps={nav}
      counter={question && `${question} of ${QUESTION_NUMBERS.length}`}
      onBack={onBack ?? (previous && (() => back(previous)))}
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
              if (link.token) deliver({ type: 'opened', token: link.token })
              go(editing ? 'thanks' : 'basics')
            }}
            onFaceTap={onSecretTap}
          >
            {invite.words.map((words) => (
              <p key={words}>{words}</p>
            ))}
          </MessageScreen>
        )
      case 'basics':
        return (
          <BasicsScreen
            key={run}
            state={state}
            research={invite.research === 'priya'}
            nextLabel={editing ? 'Save' : 'Continue'}
            onName={(name) => dispatch({ type: 'setName', name })}
            onIntro={(intro) => dispatch({ type: 'setIntro', intro })}
            onAccount={(account, mine) => dispatch({ type: 'setAccount', account, mine })}
            onNext={() => advance('q1')}
            shell={shell}
          />
        )
      case 'q1':
      case 'q2':
      case 'q3':
      case 'q4':
      case 'q5': {
        const q = question!
        const next: GuestStep = q === 5 ? 'away' : `q${(q + 1) as QuestionNumber}`
        return (
          <QuestionScreen
            key={`${run}:${step}`}
            question={GUEST_QUESTIONS[q].ask}
            takeKey={takeKey(q)}
            answer={state.answers[q]}
            note={q === 1 ? testNote(invite.connected) : undefined}
            example={q === 1 ? EXAMPLE_ANSWER : undefined}
            nextLabel={editing ? 'Save' : undefined}
            shell={shell}
            onAnswer={(answer) => dispatch({ type: 'answer', q, answer })}
            onNext={() => advance(next)}
            onSkip={() => {
              dispatch({ type: 'answer', q, answer: { kind: 'skipped' } })
              advance(next)
            }}
          />
        )
      }
      case 'away':
        return (
          <AwayScreen
            key={run}
            text={state.offLimits}
            editing={editing}
            onText={(text) => dispatch({ type: 'setOffLimits', text })}
            onNext={() => advance('people')}
            shell={shell}
          />
        )
      case 'people':
        return (
          <PeopleScreen
            key={run}
            guest={firstName(state.name)}
            people={state.people}
            adding={state.adding}
            onAdding={(person) => dispatch({ type: 'setAdding', person })}
            research={invite.research === 'priya'}
            editing={editing}
            onAdd={(person, index) => dispatch({ type: 'addPerson', person, index })}
            onRemove={(token) => dispatch({ type: 'removePerson', token })}
            onSend={send}
            onSave={() => go('thanks')}
            shell={shell}
          />
        )
      case 'thanks':
        return (
          <ThanksScreen
            state={state}
            takeKey={takeKey}
            landing={landing}
            onLanded={() => setLanding(false)}
            onChange={go}
            onSend={send}
            onPack={() => go('pack')}
            shell={shell}
          />
        )
      case 'pack':
        return (
          state.sent && (
            <PackScreen
              sent={state.sent}
              recordOn={invite.recordOn}
              time={invite.time}
              mode={invite.mode}
              uid={link.key}
              onBack={() => back('thanks')}
              shell={shell}
            />
          )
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
