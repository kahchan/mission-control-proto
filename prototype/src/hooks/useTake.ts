import { useEffect, useSyncExternalStore } from 'react'
import { getTake, openTakes, subscribeTakes, wantTake } from '../lib/takes.ts'

/**
 * The recording of an answer, made on this page or on another page of this browser. Null when this
 * page does not have it, or has only an older one.
 */
export function useTake(key: string, ms: number) {
  useEffect(() => {
    // Here, not only in the page: a child's effect runs before its parent's.
    openTakes()
    wantTake(key, ms)
  }, [key, ms])
  const take = useSyncExternalStore(subscribeTakes, () => getTake(key))
  return take?.ms === ms ? take : null
}
