import { cn } from 'cn'
import { ArrowDown, ArrowUp } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Cite } from '@/features/host/Cite'
import { useDraft } from '@/hooks/useDraft'
import { useSendSeen } from '@/hooks/useSendSeen'
import { introLine } from '@/lib/content'
import { formatClock } from '@/lib/clock'
import { formatDay } from '@/lib/dates'
import { ignoreDoubleTap } from '@/lib/doubleTap'
import { buildDoc, citedSources, itemLabel, moved, replyWords } from '@/lib/hostDoc'
import type { DocItem, DocSegment } from '@/lib/hostDoc'
import { firstName } from '@/lib/model'
import type { Episode, Reply } from '@/lib/model'
import { glide } from '@/lib/motion'
import { docAnsweredAt, docKey } from '@/lib/nextStep'
import { researchFor } from '@/lib/research'
import { hostStore } from '@/lib/store'

/** The story moves away from the button, so the focus goes to the heading of its section. */
function setInDoc(token: string, inDoc: boolean, button: HTMLElement) {
  const before = button.closest('section')
  flushSync(() => hostStore.dispatch({ type: 'setInDoc', token, inDoc }))
  const item = document.querySelector(`[data-item="${token}"]`)
  const section = inDoc ? item?.closest('section') : before
  section?.querySelector('h3')?.focus()
}

export function HostDocTab({ episode }: { episode: Episode }) {
  const [editing, setEditing] = useState(false)
  const doc = buildDoc(episode)
  const sources = researchFor(episode.research)?.sources ?? []
  const cited = citedSources(doc, sources)
  const guest = firstName(episode.guest)
  const toggle = useRef<HTMLButtonElement>(null)
  const article = useRef<HTMLElement>(null)
  useSendSeen(docKey(episode.id), docAnsweredAt(episode) || null)

  // One button for Print and Done, so the focus has a place to stay.
  const edit = (next: boolean) => {
    ignoreDoubleTap()
    flushSync(() => setEditing(next))
    toggle.current?.focus()
  }

  // The browser uses the title as the name of the printed file.
  useEffect(() => {
    const before = document.title
    document.title = `${guest} · host doc`
    return () => {
      document.title = before
    }
  }, [guest])

  const move = (id: string, by: -1 | 1) => {
    const order = doc.segments.map((s) => s.id)
    const section = document.getElementById(`segment-${id}`)
    if (!section || !article.current) return
    // The page header moves too, or it would jump while the segments slide.
    const blocks = [article.current.previousElementSibling, ...article.current.children]
    glide(
      () =>
        flushSync(() =>
          hostStore.dispatch({ type: 'setOrder', id: episode.id, order: moved(order, id, by) }),
        ),
      blocks.filter((block) => block instanceof HTMLElement),
      section,
    )
    // The focus follows the segment. At an end, it goes to the button that still works.
    const same = section.querySelector<HTMLButtonElement>(`[data-move="${by}"]`)
    const other = section.querySelector<HTMLButtonElement>(`[data-move="${-by}"]`)
    ;(same?.disabled ? other : same)?.focus({ preventScroll: true })
  }

  return (
    <article ref={article} className="flex max-w-180 flex-col gap-8 text-sm print:gap-4">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        {/* The page header has the name and the date. Paper does not have the page header. */}
        <div className="flex min-w-0 flex-col gap-1">
          <h2 className="hidden text-lg font-semibold print:block">{episode.guest}</h2>
          {episode.intro && <p>{introLine(episode.guest, episode.intro)}</p>}
          <p className="hidden print:block">
            {formatDay(episode.recordOn)}, {episode.time}
          </p>
        </div>
        <div className="flex shrink-0 gap-2 print:hidden">
          <Button ref={toggle} size="sm" onClick={() => (editing ? edit(false) : window.print())}>
            {editing ? 'Done' : 'Print'}
          </Button>
          {!editing && (
            <Button size="sm" variant="outline" onClick={() => edit(true)}>
              Edit
            </Button>
          )}
        </div>
      </div>

      {episode.offLimits && (
        <p className="border-y py-4 print:py-2">
          <span className="font-semibold">Keep away from:</span> {episode.offLimits}
        </p>
      )}

      {doc.segments.map((segment, i) => (
        <section
          key={segment.id}
          id={`segment-${segment.id}`}
          className="relative flex flex-col gap-4 bg-background print:gap-2"
        >
          <div className="flex flex-col gap-2 print:gap-1">
            <div className="flex items-center justify-between gap-2">
              <h3 tabIndex={-1} className="font-medium text-muted-foreground print:text-foreground">
                {i + 1} · {segment.title}
              </h3>
              {editing && (
                <div className="flex gap-2 print:hidden">
                  <Button
                    size="icon"
                    variant="outline"
                    aria-label="Move up"
                    data-move={-1}
                    disabled={i === 0}
                    onClick={() => move(segment.id, -1)}
                  >
                    <ArrowUp />
                  </Button>
                  <Button
                    size="icon"
                    variant="outline"
                    aria-label="Move down"
                    data-move={1}
                    disabled={i === doc.segments.length - 1}
                    onClick={() => move(segment.id, 1)}
                  >
                    <ArrowDown />
                  </Button>
                </div>
              )}
            </div>
            <Ask episodeId={episode.id} segment={segment} number={i + 1} editing={editing} />
            {segment.close && (
              <p className="font-semibold">Close to what {guest} wants to avoid.</p>
            )}
            {segment.why && (
              <p>
                {segment.why.text}
                <Cite numbers={segment.why.sources} sources={sources} />
              </p>
            )}
          </div>
          {segment.items.map((item) => (
            <Item key={item.key} item={item} editing={editing} />
          ))}
        </section>
      ))}

      {doc.more.length > 0 && (
        <section className="flex flex-col gap-4 print:gap-2">
          <h3 tabIndex={-1} className="font-medium text-muted-foreground print:text-foreground">
            More from {guest}
          </h3>
          {doc.more.map((item) => (
            <Item key={item.key} item={item} editing={editing} bare />
          ))}
        </section>
      )}

      {editing && doc.left.length > 0 && (
        <section className="flex flex-col gap-4 print:hidden">
          <h3 className="font-medium text-muted-foreground">Left out</h3>
          {doc.left.map((item) => (
            <div key={item.key} className="flex items-start justify-between gap-4">
              <Words item={item} />
              <Button
                size="sm"
                variant="link"
                onClick={(event) => setInDoc(item.token, true, event.currentTarget)}
              >
                Put back
              </Button>
            </div>
          ))}
        </section>
      )}

      {cited.length > 0 && (
        <p className="hidden text-xs print:block">
          Sources: {cited.map((s) => `[${s.number}] ${s.title} (${s.kind})`).join('; ')}
        </p>
      )}
    </article>
  )
}

function Ask({
  episodeId,
  segment,
  number,
  editing,
}: {
  episodeId: string
  segment: DocSegment
  number: number
  editing: boolean
}) {
  const { draft, setDraft, flush } = useDraft(segment.ask, (ask) =>
    hostStore.dispatch({ type: 'setAsk', id: episodeId, segment: segment.id, ask: ask.trim() }),
  )
  const text = 'text-lg leading-7 font-medium'
  if (!editing) return <p className={text}>{segment.ask}</p>
  return (
    <>
      {/* Paper gets the words, not the field. */}
      <p className={cn(text, 'hidden print:block')}>{segment.ask}</p>
      <Textarea
        aria-label={`Question ${number}`}
        className={cn(text, 'min-h-16 print:hidden')}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={() => {
          flush()
          // An empty text brings back the original, also when it was the original before.
          if (!draft.trim()) setDraft(segment.ask)
        }}
      />
    </>
  )
}

const spoken = (reply: Reply) =>
  replyWords(reply) ?? (reply.kind === 'voice' && `Voice · ${formatClock(reply.ms)}, no note yet`)

function Words({ item, bare }: { item: DocItem; bare?: boolean }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      {!bare && <p className="font-medium">{itemLabel(item)}</p>}
      {item.replies.map((reply, i) => (
        <p key={i}>{spoken(reply)}</p>
      ))}
    </div>
  )
}

function Item({ item, editing, bare }: { item: DocItem; editing: boolean; bare?: boolean }) {
  return (
    <div
      data-item={item.token}
      className={cn(
        'flex break-inside-avoid items-start justify-between gap-4',
        // A friend's story is what the guest has not heard, so it must not look like an answer.
        item.kind === 'surprise' && 'border-l-2 border-foreground pl-4',
        item.kind === 'background' &&
          'rounded-lg bg-muted p-4 print:rounded-none print:border print:border-foreground print:bg-background print:px-2 print:py-1',
      )}
    >
      <Words item={item} bare={bare} />
      {editing && item.kind !== 'answer' && (
        <Button
          size="sm"
          variant="link"
          className="print:hidden"
          onClick={(event) => setInDoc(item.token, false, event.currentTarget)}
        >
          Leave out
        </Button>
      )}
    </div>
  )
}
