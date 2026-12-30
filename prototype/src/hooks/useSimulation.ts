import { useCallback, useEffect, useRef } from 'react'
import { linkStatus } from '../lib/model.ts'
import type { Undated, VisitorAction, Workspace } from '../lib/model.ts'
import { ANSWER_AFTER_MS, OPEN_AFTER_MS, simulatedAnswer, simulatedOpen } from '../lib/simulate.ts'
import { deliver, hostStore, isClaimed } from '../lib/store.ts'

type Play = (ws: Workspace, token: string) => Undated<VisitorAction> | null

/** Plays the person behind a link that the host copied, when no page does. */
export function useSimulation() {
  const timers = useRef(new Map<string, number[]>())

  const stop = useCallback((token?: string) => {
    for (const [key, ids] of timers.current) {
      if (token && key !== token) continue
      ids.forEach((id) => window.clearTimeout(id))
      timers.current.delete(key)
    }
  }, [])

  useEffect(() => () => stop(), [stop])

  const start = useCallback(
    (token: string) => {
      stop(token)
      const after = (ms: number, play: Play) =>
        window.setTimeout(() => {
          const ws = hostStore.get()
          // Unsent again means that the data was loaded again since the copy.
          if (isClaimed(token) || linkStatus(ws, token) === 'unsent') return
          const action = play(ws, token)
          if (action) deliver(action)
        }, ms)
      timers.current.set(token, [
        after(OPEN_AFTER_MS, simulatedOpen),
        after(ANSWER_AFTER_MS, simulatedAnswer),
      ])
    },
    [stop],
  )

  return { start, stop }
}
