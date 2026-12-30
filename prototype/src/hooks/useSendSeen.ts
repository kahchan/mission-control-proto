import { useEffect } from 'react'
import { hostStore } from '../lib/store.ts'

/** Records that the host saw something. A page in a background tab has not been seen. */
export function useSendSeen(key: string | undefined, at: number | null) {
  useEffect(() => {
    if (!key || at === null) return
    const send = () => {
      if (document.hidden || (hostStore.get().seen[key] ?? 0) >= at) return
      hostStore.dispatch({ type: 'seen', token: key, at })
    }
    send()
    document.addEventListener('visibilitychange', send)
    return () => document.removeEventListener('visibilitychange', send)
  }, [key, at])
}
