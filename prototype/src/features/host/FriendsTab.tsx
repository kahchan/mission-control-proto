import { cn } from 'cn'
import { type FormEvent, useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Poster } from '@/components/brand/Poster'
import { TextField } from '@/components/layout/TextField'
import { Button, LinkButton } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { MessageCard } from '@/features/host/MessageCard'
import { ReplyView } from '@/features/host/ReplyView'
import { Status } from '@/features/host/Status'
import { replaceHash } from '@/hooks/useHostRoute'
import { useChanged } from '@/hooks/useChanged'
import { useMarkSeen } from '@/hooks/useMarkSeen'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { friendQuestions } from '@/lib/content'
import { ignoreDoubleTap } from '@/lib/doubleTap'
import { routeHash } from '@/lib/hostRoute'
import { firstName, isNew, isUnanswered, newToken } from '@/lib/model'
import type { Episode, Friend, Workspace } from '@/lib/model'
import { FADE_IN } from '@/lib/motion'
import { consentLine, firstFriend, friendLabel } from '@/lib/nextStep'
import { useShow } from '@/lib/show'
import { friendLink, friendWords, hostStore } from '@/lib/store'

type FriendsTabProps = {
  ws: Workspace
  episode: Episode
  friendToken: string | null
  now: number
  onCopied: (token: string) => void
}

type Removed = { friend: Friend; index: number }

export function FriendsTab({ ws, episode, friendToken, now, onCopied }: FriendsTabProps) {
  const laptop = useMediaQuery('(min-width: 1024px)')
  const [adding, setAdding] = useState(false)
  const [removed, setRemoved] = useState<Removed | null>(null)
  const guest = firstName(episode.guest)
  const { friends } = episode
  const hrefOf = (friend?: string) => routeHash({ episode: episode.id, tab: 'friends', friend })

  const chosen = friends.find((f) => f.token === friendToken)
  const selected = chosen ?? (laptop ? firstFriend(ws, episode) : undefined)
  const fresh = useMarkSeen(ws, selected)

  // Pinned in the address, or the choice would move on when the friend is no longer new.
  const pin = !chosen && selected ? selected.token : null
  useEffect(() => {
    if (pin) replaceHash(routeHash({ episode: episode.id, tab: 'friends', friend: pin }))
  }, [pin, episode.id])

  const undoButton = useRef<HTMLButtonElement>(null)
  const addButton = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (removed) undoButton.current?.focus()
  }, [removed])
  // The form goes away when a friend is added, so the new friend's name takes the focus.
  const added = useRef<string | null>(null)
  useEffect(() => {
    if (!added.current || added.current !== friendToken) return
    added.current = null
    document.getElementById('friend-title')?.focus()
  }, [friendToken])
  const cancelAdd = () => {
    flushSync(() => setAdding(false))
    addButton.current?.focus()
  }

  const rows: (Friend | null)[] = [...friends]
  if (removed && !friends.some((f) => f.token === removed.friend.token)) {
    rows.splice(removed.index, 0, null)
  }

  const remove = (friend: Friend) => {
    // The next friend takes this one's place, under the same button.
    ignoreDoubleTap()
    setRemoved({ friend, index: friends.indexOf(friend) })
    hostStore.dispatch({ type: 'removeFriend', token: friend.token })
    replaceHash(hrefOf())
  }
  const undo = () => {
    if (!removed) return
    flushSync(() => {
      hostStore.dispatch({ type: 'restoreFriend', id: episode.id, ...removed })
      setRemoved(null)
    })
    document.querySelector<HTMLElement>(`[data-friend="${removed.friend.token}"]`)?.focus()
  }

  return (
    <div className="flex flex-col items-start gap-8 text-sm lg:flex-row">
      <div
        className={cn(
          'w-full flex-col gap-4 lg:flex lg:w-80 lg:shrink-0',
          chosen ? 'hidden' : 'flex',
        )}
      >
        {rows.length === 0 ? (
          <p>{guest} has not named anyone yet.</p>
        ) : (
          <ul className="flex flex-col divide-y">
            {rows.map((friend) => {
              if (!friend) {
                return (
                  <li key="removed" className="flex min-h-16 items-center gap-2 px-2">
                    <span role="status">Removed.</span>
                    <Button ref={undoButton} size="sm" variant="link" onClick={undo}>
                      Undo
                    </Button>
                  </li>
                )
              }
              const open = friend.token === selected?.token
              const label = friendLabel(friend, open ? fresh : isNew(ws, friend))
              return (
                <li key={friend.token}>
                  <a
                    data-friend={friend.token}
                    href={hrefOf(friend.token)}
                    aria-current={open ? 'true' : undefined}
                    className="flex min-h-16 flex-col justify-center gap-1 rounded-sm px-2 py-4 -outline-offset-2 hover:bg-muted aria-[current]:bg-accent"
                  >
                    <span className="truncate font-medium">{friend.name}</span>
                    <Status mark={label.mark}>{label.text}</Status>
                  </a>
                </li>
              )
            })}
          </ul>
        )}
        {episode.cancelled ? null : adding ? (
          <AddFriend
            guest={guest}
            onCancel={cancelAdd}
            onAdd={(person) => {
              const token = newToken()
              hostStore.dispatch({
                type: 'addFriend',
                id: episode.id,
                person: { token, ...person },
                at: Date.now(),
              })
              setAdding(false)
              added.current = token
              window.location.hash = hrefOf(token)
            }}
          />
        ) : (
          <Button
            ref={addButton}
            size="sm"
            variant="outline"
            className="self-start"
            onClick={() => setAdding(true)}
          >
            Add a friend
          </Button>
        )}
      </div>

      {rows.length === 0 && !adding && !episode.cancelled && (
        <div className="w-full max-w-96">
          <Poster art="meet" className="rounded-xl" />
        </div>
      )}

      {selected && (
        <div className="flex w-full max-w-140 min-w-0 grow flex-col gap-4">
          <LinkButton
            href={hrefOf()}
            size="flush"
            variant="link"
            className="self-start text-sm lg:hidden"
          >
            All friends
          </LinkButton>
          <FriendDetail
            key={selected.token}
            episode={episode}
            friend={selected}
            fresh={fresh}
            now={now}
            onRemove={() => remove(selected)}
            onCopied={onCopied}
          />
        </div>
      )}
    </div>
  )
}

function AddFriend({
  guest,
  onAdd,
  onCancel,
}: {
  guest: string
  onAdd: (person: { name: string; role: string; contact: string }) => void
  onCancel: () => void
}) {
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const read = (key: string) => String(data.get(key) ?? '').trim()
    if (read('name')) onAdd({ name: read('name'), role: read('role'), contact: read('contact') })
  }
  return (
    <form onSubmit={submit} className="flex flex-col gap-6">
      <TextField compact label="Name" name="name" required autoFocus />
      <TextField compact label={`How they know ${guest}`} name="role" />
      <TextField compact label="Phone or email" name="contact" />
      <div className="flex gap-2">
        <Button type="submit" size="sm" variant="outline">
          Add
        </Button>
        <Button type="button" size="sm" variant="link" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  )
}

function FriendDetail({
  episode,
  friend,
  fresh,
  now,
  onRemove,
  onCopied,
}: {
  episode: Episode
  friend: Friend
  fresh: boolean
  now: number
  onRemove: () => void
  onCopied: (token: string) => void
}) {
  const show = useShow()
  const name = firstName(friend.name)
  const { status, token, contact } = friend
  const arrived = useChanged(status === 'answered')
  const [changing, setChanging] = useState(false)
  const changeButton = useRef<HTMLButtonElement>(null)
  const cancelChange = () => {
    flushSync(() => setChanging(false))
    changeButton.current?.focus()
  }
  const questions = friendQuestions(firstName(episode.guest))
  // A cancelled episode has no message to send, so no contact to add either.
  const open = !episode.cancelled && isUnanswered(status)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-col gap-1">
          <h2 id="friend-title" tabIndex={-1} className="text-lg font-semibold wrap-anywhere">
            {friend.name}
          </h2>
          <p className="wrap-anywhere text-muted-foreground">
            {[friend.role, contact].filter(Boolean).join(' · ')}
          </p>
          {friend.dropped && <p>{firstName(episode.guest)} took this name off the list.</p>}
          {open && contact && !changing && (
            <Button
              ref={changeButton}
              size="flush"
              variant="link"
              className="h-6 self-start text-sm pointer-coarse:h-11"
              onClick={() => setChanging(true)}
            >
              Change contact
            </Button>
          )}
        </div>
        {status === 'unsent' && !episode.cancelled && (
          <Button
            size="flush"
            variant="link"
            className="h-6 text-sm pointer-coarse:h-11"
            onClick={onRemove}
          >
            Remove
          </Button>
        )}
      </div>

      {open && (!contact || changing) && (
        <form
          className="flex items-end gap-2"
          onSubmit={(event) => {
            event.preventDefault()
            const next = String(new FormData(event.currentTarget).get('contact') ?? '').trim()
            if (!next) return
            flushSync(() => {
              hostStore.dispatch({ type: 'setContact', token, contact: next })
              setChanging(false)
            })
            document.getElementById('friend-title')?.focus()
          }}
        >
          <div className="min-w-0 grow">
            <TextField
              compact
              label="Phone or email"
              name="contact"
              defaultValue={contact}
              autoFocus={changing}
            />
          </div>
          {/* For an unsent link this is the next step, so it is the filled button. */}
          <Button
            type="submit"
            size="sm"
            variant={status === 'unsent' && !changing ? 'default' : 'outline'}
          >
            {changing ? 'Save' : 'Add'}
          </Button>
          {changing && (
            <Button type="button" size="sm" variant="link" onClick={cancelChange}>
              Cancel
            </Button>
          )}
        </form>
      )}

      {open && isUnanswered(status) && (
        <MessageCard
          token={token}
          status={status}
          at={friend.at}
          now={now}
          outdated={friend.outdated}
          words={friendWords(show, episode, friend)}
          link={friendLink(show, episode, friend)}
          filled={Boolean(contact)}
          onCopied={onCopied}
        />
      )}

      {fresh && <Status mark="new">New</Status>}
      {status === 'declined' && <p>{name} said no.</p>}
      {status === 'withdrawn' && <p>{name} took the story back.</p>}

      {status === 'answered' && (
        <div className={cn('flex flex-col gap-4', arrived && FADE_IN)}>
          <p
            className={
              friend.use === 'background' ? 'rounded-lg bg-muted p-4 font-semibold' : 'font-medium'
            }
          >
            {consentLine(friend)}
          </p>
          <ul className="flex flex-col divide-y">
            {([1, 2] as const).map((q) => (
              <li key={q} className="flex flex-col gap-2 py-4 first:pt-0">
                <h3 className="font-medium">{questions[q]}</h3>
                <ReplyView
                  reply={friend.replies[q]}
                  name={name}
                  onNote={(note) => hostStore.dispatch({ type: 'setNote', token, q, note })}
                />
              </li>
            ))}
          </ul>
          <label className="flex min-h-11 cursor-pointer items-center justify-between gap-4 font-medium">
            Use in the host doc
            <Switch
              checked={friend.inDoc}
              onCheckedChange={(inDoc) => hostStore.dispatch({ type: 'setInDoc', token, inDoc })}
            />
          </label>
        </div>
      )}
    </div>
  )
}
