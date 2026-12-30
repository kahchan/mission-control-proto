import { cn } from 'cn'
import { NewDot } from '@/features/host/Status'
import { formatShortDay } from '@/lib/dates'
import type { Workspace } from '@/lib/model'
import { byDate, hasNew, nextStep } from '@/lib/nextStep'
import { type HostPageName, routeHash } from '@/lib/hostRoute'

const ROW =
  'flex h-9 shrink-0 items-center gap-2 rounded-sm px-2 text-sm hover:bg-sidebar-accent pointer-coarse:h-11 aria-[current]:bg-sidebar-accent aria-[current]:font-medium'

export function HostNav({
  ws,
  current,
  page,
  now,
}: {
  ws: Workspace
  current: string | null
  page: HostPageName | null
  now: number
}) {
  const episodes = byDate(ws.episodes).filter((e) => !e.cancelled)
  return (
    <div className="flex grow flex-col justify-between gap-6">
      <div className="flex flex-col gap-2">
        <a href="#" aria-current={current || page ? undefined : 'page'} className={ROW}>
          Episodes
        </a>
        <ul className="flex flex-col">
          {episodes.map((episode) => (
            <li key={episode.id}>
              <a
                href={routeHash({ episode: episode.id, tab: nextStep(ws, episode, now).tab })}
                aria-current={episode.id === current ? 'page' : undefined}
                className={cn(ROW, 'text-foreground')}
              >
                <span className="min-w-0 grow truncate">{episode.guest}</span>
                {hasNew(ws, episode) && <NewDot />}
                <span className="shrink-0 text-muted-foreground">
                  {formatShortDay(episode.recordOn)}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
      <a
        href={routeHash({ page: 'settings' })}
        aria-current={page === 'settings' ? 'page' : undefined}
        className={ROW}
      >
        Show settings
      </a>
    </div>
  )
}
