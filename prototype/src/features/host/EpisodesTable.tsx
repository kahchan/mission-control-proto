import { Poster } from '@/components/brand/Poster'
import { LinkButton } from '@/components/ui/button'
import { Status } from '@/features/host/Status'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { formatShortDay, relativeDay, toIsoDay } from '@/lib/dates'
import { routeHash } from '@/lib/hostRoute'
import type { Episode, Workspace } from '@/lib/model'
import { answerCount, byDate, friendCount, nextStep, type NextStep } from '@/lib/nextStep'

type Row = { episode: Episode; step: NextStep; filled: boolean }

// The name's link covers the row, so the whole row opens the episode.
function GuestLink({ episode, step }: Row) {
  return (
    <a
      href={routeHash({ episode: episode.id, tab: step.tab })}
      className="block min-w-0 truncate font-medium after:absolute after:inset-0"
    >
      {episode.guest}
    </a>
  )
}

function Action({ episode, step, filled }: Row) {
  if (!step.needsHost) return null
  return (
    <LinkButton
      size="sm"
      variant={filled ? 'default' : 'outline'}
      className="relative"
      href={routeHash({ episode: episode.id, tab: step.tab, friend: step.friend })}
    >
      {step.action}
    </LinkButton>
  )
}

export function EpisodesTable({ ws, now }: { ws: Workspace; now: number }) {
  const laptop = useMediaQuery('(min-width: 1024px)')
  const today = toIsoDay(new Date(now))
  const steps = byDate(ws.episodes).map((episode) => ({
    episode,
    step: nextStep(ws, episode, now),
  }))
  const first = steps.find((r) => r.step.needsHost)
  const rows: Row[] = steps.map((r) => ({ ...r, filled: r === first }))

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <h1 tabIndex={-1} className="text-xl font-semibold outline-none">
          Episodes
        </h1>
        <LinkButton
          size="sm"
          variant={rows.length === 0 ? 'default' : 'outline'}
          href={routeHash({ page: 'new' })}
        >
          New episode
        </LinkButton>
      </div>
      {rows.length === 0 && (
        <>
          <p className="text-sm">No episodes yet.</p>
          <Poster art="plan" wide={laptop} className="rounded-xl" />
        </>
      )}
      {rows.length > 0 && (
        <>
          <table className="hidden w-full text-left text-sm whitespace-nowrap lg:table">
            <thead className="border-b text-muted-foreground">
              <tr>
                {['Guest', 'Next step', 'Answers', 'Friends', 'Recording'].map((title) => (
                  <th key={title} scope="col" className="py-2 pr-6 font-medium">
                    {title}
                  </th>
                ))}
                <td />
              </tr>
            </thead>
            <tbody className="divide-y">
              {rows.map((row) => {
                const answers = answerCount(row.episode)
                const friends = friendCount(row.episode)
                return (
                  <tr key={row.episode.id} className="relative h-16 hover:bg-muted">
                    <th scope="row" className="w-1/3 max-w-0 py-2 pr-6">
                      <GuestLink {...row} />
                    </th>
                    <td className="py-2 pr-6">
                      <div className="max-w-52 xl:max-w-80">
                        <Status mark={row.step.mark}>{row.step.text}</Status>
                      </div>
                    </td>
                    <td className="py-2 pr-6 tabular-nums">
                      {answers ? `${answers.given} of ${answers.of}` : '–'}
                    </td>
                    <td className="py-2 pr-6 tabular-nums">
                      {friends ? `${friends.answered} of ${friends.of}` : '–'}
                    </td>
                    <td className="py-2 pr-6">
                      <span className="block">{formatShortDay(row.episode.recordOn)}</span>
                      {!row.episode.cancelled && (
                        <span className="block text-muted-foreground">
                          {relativeDay(today, row.episode.recordOn)}
                        </span>
                      )}
                    </td>
                    <td className="py-2 text-right">
                      <Action {...row} />
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          <ul className="flex flex-col divide-y text-sm lg:hidden">
            {rows.map((row) => (
              <li key={row.episode.id} className="relative flex flex-col items-start gap-2 py-4">
                <div className="flex w-full justify-between gap-2">
                  <GuestLink {...row} />
                  <span className="shrink-0 text-muted-foreground">
                    {formatShortDay(row.episode.recordOn)}
                  </span>
                </div>
                <Status mark={row.step.mark}>{row.step.text}</Status>
                <Action {...row} />
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}
