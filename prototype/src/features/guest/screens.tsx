import { cn } from 'cn'
import { useRef, useState } from 'react'
import { type Shell, StepTitle } from '@/components/layout/FlowShell'
import { HostByline } from '@/components/layout/ShowArt'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Textarea } from '@/components/ui/textarea'
import type { Account, GuestState } from '@/features/guest/state'
import { TextField } from '@/components/layout/TextField'
import { useDraft } from '@/hooks/useDraft'
import { introLine } from '@/lib/content'
import { useShow } from '@/lib/show'

const ACCOUNTS: { id: Account; label: string }[] = [
  { id: 'kettle', label: 'Kettle, kettle.example' },
  { id: 'posts', label: 'Priya Raman, public posts' },
]

export function BasicsScreen({
  state,
  research,
  nextLabel,
  onName,
  onIntro,
  onAccount,
  onNext,
  shell,
}: {
  state: GuestState
  research: boolean
  nextLabel: string
  onName: (name: string) => void
  onIntro: (intro: string) => void
  onAccount: (account: Account, mine: boolean) => void
  onNext: () => void
  shell: Shell
}) {
  const { hostFirst } = useShow()
  const name = useDraft(state.name, onName)
  const intro = useDraft(state.intro, onIntro)
  const [tried, setTried] = useState(false)
  const nameField = useRef<HTMLInputElement>(null)
  const missing = name.draft.trim() === ''

  const next = () => {
    name.flush()
    intro.flush()
    if (!missing) return onNext()
    setTried(true)
    nameField.current?.focus()
  }

  return shell(
    <>
      <HostByline />
      <StepTitle>Is this right?</StepTitle>
      <div className="flex flex-col gap-6">
        <TextField
          ref={nameField}
          label="Your name"
          autoComplete="name"
          value={name.draft}
          error={tried && missing ? 'Write your name.' : undefined}
          onChange={(event) => name.setDraft(event.target.value)}
          onBlur={name.flush}
        />
        <div className="flex flex-col gap-2">
          <TextField
            label={`How should ${hostFirst} introduce you?`}
            value={intro.draft}
            onChange={(event) => intro.setDraft(event.target.value)}
            onBlur={intro.flush}
          />
          {!missing && (
            <p className="wrap-break-word">
              On the show, {hostFirst} says: “{introLine(name.draft.trim(), intro.draft)}”
            </p>
          )}
        </div>
      </div>
      {research && (
        <div role="group" aria-label="Are these accounts yours?" className="flex flex-col gap-4">
          <span className="font-medium">Are these accounts yours?</span>
          <div className="flex flex-col divide-y">
            {ACCOUNTS.map(({ id, label }) => (
              <label
                key={id}
                className="flex min-h-13 cursor-pointer items-center gap-2 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring"
              >
                <Checkbox
                  checked={state.accounts[id]}
                  onCheckedChange={(mine) => onAccount(id, mine)}
                />
                {label}
              </label>
            ))}
          </div>
        </div>
      )}
    </>,
    <Button size="lg" onClick={next}>
      {nextLabel}
    </Button>,
  )
}

export function AwayScreen({
  text,
  editing,
  onText,
  onNext,
  shell,
}: {
  text: string
  editing: boolean
  onText: (text: string) => void
  onNext: () => void
  shell: Shell
}) {
  const { hostFirst } = useShow()
  const draft = useDraft(text, onText)
  const title = `Anything ${hostFirst} should keep away from?`
  const leave = () => {
    draft.flush()
    onNext()
  }

  return shell(
    <>
      <StepTitle>{title}</StepTitle>
      <Textarea
        aria-label={title}
        value={draft.draft}
        onChange={(event) => draft.setDraft(event.target.value)}
        onBlur={draft.flush}
      />
    </>,
    <>
      <Button size="lg" onClick={leave}>
        {editing ? 'Save' : 'Continue'}
      </Button>
      {!editing && (
        // Not there when there is text, or a slip of the thumb erases it. It keeps its space.
        <Button variant="link" className={cn(draft.draft.trim() && 'invisible')} onClick={leave}>
          Nothing comes to mind
        </Button>
      )}
    </>,
  )
}
