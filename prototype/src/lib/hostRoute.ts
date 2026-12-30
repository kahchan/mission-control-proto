import type { Tab } from './nextStep.ts'

export type HostPageName = 'new' | 'settings'

export type HostRoute = {
  page: HostPageName | null
  episode: string | null
  tab: Tab | null
  friend: string | null
}

const TABS: readonly Tab[] = ['research', 'answers', 'friends', 'doc']

export function parseRoute(hash: string): HostRoute {
  const params = new URLSearchParams(hash.replace(/^#/, ''))
  const tab = params.get('tab') as Tab
  const page = params.get('page')
  return {
    page: page === 'new' || page === 'settings' ? page : null,
    episode: params.get('e') || null,
    tab: TABS.includes(tab) ? tab : null,
    friend: params.get('f') || null,
  }
}

export function routeHash({ page, episode, tab, friend }: Partial<HostRoute>): string {
  if (page) return `#page=${page}`
  if (!episode) return '#'
  const params = new URLSearchParams({ e: episode })
  if (tab) params.set('tab', tab)
  if (friend) params.set('f', friend)
  return `#${params}`
}

/** The two test switches. `rest` is the address without `at`, so a refresh does not reset the work. */
export function parseSwitches(hash: string): { home: boolean; panel: boolean; rest: string } {
  const params = new URLSearchParams(hash.replace(/^#/, ''))
  const home = params.get('at') === 'home'
  const panel = params.get('panel') === '1'
  params.delete('at')
  return { home, panel, rest: `#${params}` }
}
