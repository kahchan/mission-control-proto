import { useEffect } from 'react'
import { claim } from '../lib/store.ts'
import { openTakes } from '../lib/takes.ts'

/** What the guest page and the friend page both do with the browser. */
export function useVisitorPage(token: string | null, invite: unknown, reset: () => void) {
  useEffect(openTakes, [])

  // A second link opened in the same tab changes only the hash, which does not reload the page.
  useEffect(() => {
    const reload = () => {
      reset()
      location.reload()
    }
    addEventListener('hashchange', reload)
    return () => removeEventListener('hashchange', reload)
  }, [reset])

  // Again after each change, because the host page can load new data that drops the claim.
  useEffect(() => {
    if (token) claim(token)
  }, [token, invite])
}
