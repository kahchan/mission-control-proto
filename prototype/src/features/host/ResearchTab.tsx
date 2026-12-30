import { cn } from 'cn'
import type { ReactNode } from 'react'
import { Cite } from '@/features/host/Cite'
import { useChanged } from '@/hooks/useChanged'
import { firstName } from '@/lib/model'
import type { Episode } from '@/lib/model'
import { FADE_IN } from '@/lib/motion'
import { isResearching } from '@/lib/nextStep'
import { researchFor } from '@/lib/research'

const LOOKS_AT = ['Websites', 'Podcasts', 'Articles', 'Talks', 'Public posts']

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-lg font-semibold">{title}</h2>
      {children}
    </section>
  )
}

export function ResearchTab({ episode, now }: { episode: Episode; now: number }) {
  const name = firstName(episode.guest)
  const researching = isResearching(episode, now)
  const arrived = useChanged(researching)
  if (researching) {
    return (
      <div className="flex flex-col gap-4 text-sm">
        <p role="status" className="font-medium">
          Researching {name}
        </p>
        <ul className="flex flex-col gap-2 text-muted-foreground">
          {LOOKS_AT.map((place) => (
            <li key={place}>{place}</li>
          ))}
        </ul>
      </div>
    )
  }

  const research = researchFor(episode.research)
  if (!research) {
    return (
      <div className={cn('flex max-w-140 flex-col gap-4 text-sm', arrived && FADE_IN)}>
        <p>
          This prototype does not search the web. The host doc starts with questions that suit any
          guest.
        </p>
        {episode.about && <p className="wrap-anywhere">Your link: {episode.about}</p>}
      </div>
    )
  }
  const { summary, told, angles, check, sources } = research
  const cite = (numbers: number[]) => <Cite numbers={numbers} sources={sources} />

  return (
    <div className={cn('flex max-w-140 flex-col gap-8 text-sm', arrived && FADE_IN)}>
      <Section title="In short">
        <p>
          {summary.text}
          {cite(summary.sources)}
        </p>
      </Section>
      <Section title={`Stories ${name} has told before`}>
        <ul className="flex flex-col gap-4">
          {told.map((story) => (
            <li key={story.title} className="flex flex-col gap-1">
              <span className="font-medium">{story.title}</span>
              <span>
                {story.note}
                {cite(story.sources)}
              </span>
            </li>
          ))}
        </ul>
      </Section>
      <Section title="Angles no one has asked about">
        <ul className="flex flex-col gap-2">
          {angles.map((angle) => (
            <li key={angle.text}>
              {angle.text}
              {cite(angle.sources)}
            </li>
          ))}
        </ul>
      </Section>
      {check && (
        <Section title="Check before you use">
          <p>
            {check.text}
            {cite(check.sources)}
          </p>
        </Section>
      )}
      <Section title="Sources">
        <ol className="flex flex-col gap-2">
          {sources.map((source, i) => (
            <li key={source.title} className="flex gap-2">
              <span className="w-4 shrink-0 tabular-nums">{i + 1}</span>
              <span>
                {source.title} <span className="text-muted-foreground">· {source.kind}</span>
                {episode.notMine?.includes(i + 1) && (
                  <span className="block font-medium">{name} says: not mine</span>
                )}
              </span>
            </li>
          ))}
        </ol>
      </Section>
    </div>
  )
}
