import { type FormEvent, useId, useState } from 'react'
import { type Shell, StepTitle } from '@/components/layout/FlowShell'
import { Button } from '@/components/ui/button'
import { Collapsible } from '@/components/ui/collapsible'
import { TextField } from '@/components/layout/TextField'
import { friendQuestions } from '@/lib/content'
import { ignoreDoubleTap } from '@/lib/doubleTap'
import { newToken } from '@/lib/model'
import type { Person } from '@/lib/model'
import { PRIYA_PEOPLE } from '@/lib/sample'
import { useShow } from '@/lib/show'

type Removed = { person: Person; index: number }

export function PeopleScreen({
  guest,
  people,
  adding,
  research,
  editing,
  onAdding,
  onAdd,
  onRemove,
  onSend,
  onSave,
  shell,
}: {
  guest: string
  people: Person[]
  /** The person in the form, which is open while there is one. */
  adding: Person | null
  research: boolean
  editing: boolean
  onAdding: (person: Person | null) => void
  onAdd: (person: Person, index?: number) => void
  onRemove: (token: string) => void
  onSend: () => void
  onSave: () => void
  shell: Shell
}) {
  const { hostFirst } = useShow()
  const formId = useId()
  const [removed, setRemoved] = useState<Removed | null>(null)
  const [restored, setRestored] = useState<string | null>(null)

  const open = (person: Person) => {
    ignoreDoubleTap()
    setRemoved(null)
    onAdding(person)
  }
  const close = () => {
    ignoreDoubleTap()
    document.querySelector('h1')?.focus({ preventScroll: true })
    setRestored(null)
    onAdding(null)
  }
  const add = (event: FormEvent) => {
    event.preventDefault()
    if (!adding?.name.trim()) return
    const { token, name, role, contact } = adding
    onAdd({ token, name: name.trim(), role: role.trim(), contact: contact.trim() })
    close()
  }
  const field = (key: 'name' | 'role' | 'contact') => ({
    value: adding?.[key] ?? '',
    onChange: (event: { target: { value: string } }) => {
      if (adding) onAdding({ ...adding, [key]: event.target.value })
    },
  })

  const suggested = research
    ? Object.values(PRIYA_PEOPLE).filter((s) => !people.some((p) => p.token === s.token))
    : []
  const rows: (Person | null)[] = removed
    ? (people as (Person | null)[]).toSpliced(removed.index, 0, null)
    : people
  const addButton = (
    <Button
      size={editing ? 'flush' : people.length ? 'default' : 'lg'}
      variant={editing || people.length ? 'link' : 'default'}
      onClick={() => open(blank())}
    >
      Add a person
    </Button>
  )

  // A suggestion brings the name, so the contact is what is left to write.
  const body = adding ? (
    <form id={formId} className="flex flex-col gap-6" onSubmit={add}>
      <TextField label="Name" autoFocus={!adding.name} {...field('name')} />
      <TextField label="How do you know them?" {...field('role')} />
      <TextField
        label="Phone or email"
        inputMode="email"
        autoCapitalize="none"
        autoFocus={Boolean(adding.name)}
        {...field('contact')}
      />
    </form>
  ) : (
    <>
      {rows.length > 0 && (
        <ul className="flex flex-col divide-y">
          {rows.map((person) =>
            person ? (
              <li key={person.token} className="flex items-center gap-4 py-4 first:pt-0">
                <div className="flex min-w-0 grow flex-col wrap-break-word">
                  <span className="font-medium">{person.name}</span>
                  {person.role && (
                    <span className="text-sm text-muted-foreground">{person.role}</span>
                  )}
                  <span className="text-sm text-muted-foreground">
                    {person.contact || 'No contact'}
                  </span>
                </div>
                <Button
                  variant="link"
                  size="flush"
                  autoFocus={restored === person.token}
                  aria-label={`Remove ${person.name}`}
                  onClick={() => {
                    ignoreDoubleTap()
                    setRemoved({ person, index: people.indexOf(person) })
                    onRemove(person.token)
                  }}
                >
                  Remove
                </Button>
              </li>
            ) : (
              <li key="removed" className="flex items-center gap-2 py-4 first:pt-0">
                <span role="status">Removed.</span>
                <Button
                  variant="link"
                  size="flush"
                  autoFocus
                  onClick={() => {
                    if (!removed) return
                    ignoreDoubleTap()
                    onAdd(removed.person, removed.index)
                    setRestored(removed.person.token)
                    setRemoved(null)
                  }}
                >
                  Undo
                </Button>
              </li>
            ),
          )}
        </ul>
      )}
      {/* After a send, the bar has only Save. */}
      {editing && <div className="flex">{addButton}</div>}
      {suggested.length > 0 && (
        <div className="flex flex-col gap-2">
          <span className="text-sm text-muted-foreground">Maybe</span>
          <ul className="flex flex-col divide-y">
            {suggested.map(({ token, name, role }) => (
              <li key={token} className="flex min-h-14 items-center gap-4">
                <span className="min-w-0 grow">{name}</span>
                <Button
                  variant="link"
                  size="flush"
                  aria-label={`Add ${name}`}
                  onClick={() => open({ token, name, role, contact: '' })}
                >
                  Add
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  )

  const actions = adding ? (
    <>
      <Button type="submit" form={formId} size="lg" disabled={!adding.name.trim()}>
        Add
      </Button>
      <Button variant="link" onClick={close}>
        Cancel
      </Button>
    </>
  ) : editing ? (
    <Button size="lg" onClick={onSave}>
      Save
    </Button>
  ) : people.length ? (
    <>
      <Button size="lg" onClick={onSend}>
        Send to {hostFirst}
      </Button>
      {addButton}
    </>
  ) : (
    <>
      {addButton}
      <Button variant="link" onClick={onSend}>
        Send without names
      </Button>
    </>
  )

  const questions = friendQuestions(guest)
  return shell(
    <>
      <StepTitle>Who knows the real stories?</StepTitle>
      <Collapsible label={`See what ${hostFirst} asks them`}>
        <ul className="flex flex-col gap-2">
          <li>{questions[1]}</li>
          <li>{questions[2]}</li>
        </ul>
      </Collapsible>
      {body}
      <p>{hostFirst} writes to them. You do not hear their stories before the show.</p>
    </>,
    actions,
    adding ? close : undefined,
  )
}

function blank(): Person {
  return { token: newToken(), name: '', role: '', contact: '' }
}
