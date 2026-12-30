import { useSyncExternalStore } from 'react'
import { parseRoute } from '../lib/hostRoute.ts'

function follow(listener: () => void) {
  window.addEventListener('hashchange', listener)
  return () => window.removeEventListener('hashchange', listener)
}

/** Changes the address without a new history entry. */
export function replaceHash(hash: string) {
  window.history.replaceState(null, '', hash)
  window.dispatchEvent(new HashChangeEvent('hashchange'))
}

export function useHostRoute() {
  return parseRoute(useSyncExternalStore(follow, () => window.location.hash))
}
