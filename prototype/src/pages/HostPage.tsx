import { useCallback, useEffect, useRef, useState } from 'react'
import { Poster } from '@/components/brand/Poster'
import { Wordmark } from '@/components/brand/Wordmark'
import { AppShell } from '@/components/layout/AppShell'
import { FacilitatorPanel, useSecretTaps } from '@/components/layout/FacilitatorPanel'
import { AnswersTab } from '@/features/host/AnswersTab'
import { EpisodeHeader } from '@/features/host/EpisodeHeader'
import { EpisodesTable } from '@/features/host/EpisodesTable'
import { FormPage } from '@/features/host/FormPage'
import { FriendsTab } from '@/features/host/FriendsTab'
import { HostDocTab } from '@/features/host/HostDocTab'
import { HostNav } from '@/features/host/HostNav'
import { NewEpisodeForm } from '@/features/host/NewEpisodeForm'
import { ResearchTab } from '@/features/host/ResearchTab'
import { ShowForm } from '@/features/host/ShowForm'
import { replaceHash, useHostRoute } from '@/hooks/useHostRoute'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { useNow } from '@/hooks/useNow'
import { useSimulation } from '@/hooks/useSimulation'
import { useWorkspace } from '@/hooks/useWorkspace'
import { SAMPLE_SHOW } from '@/lib/content'
import { toIsoDay } from '@/lib/dates'
import { ignoreDoubleTap } from '@/lib/doubleTap'
import { parseRoute, parseSwitches, routeHash } from '@/lib/hostRoute'
import { EMPTY } from '@/lib/model'
import type { Episode, Show } from '@/lib/model'
import { nextStep } from '@/lib/nextStep'
import { sampleWorkspace } from '@/lib/sample'
import { ShowContext } from '@/lib/show'
import { simulatedAnswer, unanswered } from '@/lib/simulate'
import { deliver, hostStore } from '@/lib/store'
import { openTakes } from '@/lib/takes'

function loadSample() {
  const workspace = sampleWorkspace(toIsoDay(new Date()), Date.now())
  hostStore.dispatch({ type: 'load', workspace })
}

export default function HostPage() {
  const ws = useWorkspace()
  const route = useHostRoute()
  const now = useNow()
  const [panel, setPanel] = useState(() => parseSwitches(location.hash).panel)
  const { start, stop } = useSimulation()
  const onSecretTap = useSecretTaps(useCallback(() => setPanel(true), []))

  useEffect(openTakes, [])

  useEffect(() => {
    const follow = () => {
      const switches = parseSwitches(location.hash)
      if (switches.panel) setPanel(true)
      if (!switches.home) return
      stop()
      loadSample()
      replaceHash(switches.rest)
    }
    follow()
    window.addEventListener('hashchange', follow)
    return () => window.removeEventListener('hashchange', follow)
  }, [stop])

  const setup = !ws.show
  const episode = setup || route.page ? undefined : ws.episodes.find((e) => e.id === route.episode)
  const step = episode && nextStep(ws, episode, now)
  const tab = step && (route.tab ?? step.tab)

  // An episode address always has its tab.
  useEffect(() => {
    const current = parseRoute(location.hash)
    if (episode && tab && current.episode === episode.id && !current.tab) {
      replaceHash(routeHash({ ...current, tab }))
    }
  }, [episode, tab])

  // A new page or tab starts at the top, with the focus on its title. On a phone, an open friend
  // is a page too. On a laptop it is not.
  const laptop = useMediaQuery('(min-width: 1024px)')
  const friend =
    !laptop && tab === 'friends' && episode?.friends.some((f) => f.token === route.friend)
      ? route.friend
      : null
  const form = setup ? 'setup' : route.page
  const page = episode ? `${episode.id}:${tab}` : (form ?? 'list')
  const shown = useRef({ page, friend })
  useEffect(() => {
    window.history.scrollRestoration = 'manual'
    const last = shown.current
    if (last.page === page && last.friend === friend) return
    shown.current = { page, friend }
    window.scrollTo(0, 0)
    if (friend) document.getElementById('friend-title')?.focus({ preventScroll: true })
    // Back to the list: the focus returns to the row that was open.
    else if (last.page === page)
      document.querySelector<HTMLElement>(`[data-friend="${last.friend}"]`)?.focus()
    else document.querySelector('h1')?.focus({ preventScroll: true })
    return ignoreDoubleTap()
  }, [page, friend])

  const testSteps = [
    { id: 'sample', label: 'Example' },
    { id: 'empty', label: 'New host' },
    ...unanswered(ws).flatMap(({ token, name, friend }) => [
      { id: `answers:${token}`, label: `${name} answers` },
      ...(friend ? [{ id: `no:${token}`, label: `${name} says no` }] : []),
    ]),
  ]
  const test = (id: string) => {
    const [what, token] = id.split(':')
    if (what === 'sample' || what === 'empty') {
      stop()
      if (what === 'sample') loadSample()
      else hostStore.dispatch({ type: 'load', workspace: EMPTY })
      window.location.hash = '#'
      return
    }
    stop(token)
    if (what === 'no') deliver({ type: 'declined', token })
    else {
      const action = simulatedAnswer(hostStore.get(), token)
      if (action) deliver(action)
    }
  }

  const saveShow = (show: Show) => hostStore.dispatch({ type: 'saveShow', show })
  const setUp = (show: Show) => {
    const kept = saveShow(show)
    // Replaced, so that Back does not return to a setup that is done.
    replaceHash(routeHash({ page: hostStore.get().episodes.length ? null : 'new' }))
    return kept
  }
  const create = (made: Episode) => {
    hostStore.dispatch({ type: 'createEpisode', episode: made })
    replaceHash(routeHash({ episode: made.id, tab: 'research' }))
  }

  const main =
    episode && tab ? (
      <div key={episode.id} className="flex flex-col gap-6">
        <EpisodeHeader ws={ws} episode={episode} tab={tab} friend={route.friend} now={now} />
        {tab === 'research' && <ResearchTab episode={episode} now={now} />}
        {tab === 'answers' && <AnswersTab ws={ws} episode={episode} now={now} onCopied={start} />}
        {tab === 'friends' && (
          <FriendsTab
            ws={ws}
            episode={episode}
            friendToken={route.friend}
            now={now}
            onCopied={start}
          />
        )}
        {tab === 'doc' && <HostDocTab episode={episode} />}
      </div>
    ) : route.page === 'new' ? (
      <FormPage title="New episode">
        <NewEpisodeForm
          today={toIsoDay(new Date(now))}
          first={ws.episodes.length === 0}
          onCreate={create}
        />
      </FormPage>
    ) : route.page === 'settings' ? (
      <FormPage title="Show settings">
        <ShowForm show={ws.show} submit="Save" onSave={saveShow} />
      </FormPage>
    ) : (
      <EpisodesTable ws={ws} now={now} />
    )

  return (
    <ShowContext value={ws.show ?? SAMPLE_SHOW}>
      {setup ? (
        <main className="flex min-h-dvh">
          <div className="mx-auto flex w-full max-w-156 flex-col gap-8 px-4 py-6 lg:px-8 lg:py-8">
            <Wordmark className="self-start" />
            <FormPage title="Set up your show">
              <ShowForm show={null} submit="Continue" onSave={setUp} />
            </FormPage>
          </div>
          <div className="hidden w-1/2 lg:block">
            <Poster art="listen" className="sticky top-0 h-dvh" />
          </div>
        </main>
      ) : (
        <AppShell
          nav={<HostNav ws={ws} current={episode?.id ?? null} page={route.page} now={now} />}
          onSecretTap={onSecretTap}
        >
          {main}
        </AppShell>
      )}
      {panel && (
        <div className="print:hidden">
          <FacilitatorPanel steps={testSteps} onJump={test} onClose={() => setPanel(false)} />
        </div>
      )}
    </ShowContext>
  )
}
