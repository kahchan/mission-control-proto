import { useCallback, useLayoutEffect, useReducer } from 'react'
import type { Dispatch } from 'react'

const RESET = Symbol('reset')

type Box<S> = { value: S; persist: boolean }

function read<S>(key: string, isValid: (raw: unknown) => raw is S): S | undefined {
  try {
    const raw: unknown = JSON.parse(window.sessionStorage.getItem(key) ?? 'null')
    return isValid(raw) ? raw : undefined
  } catch {
    return undefined
  }
}

export function usePersistentReducer<S, A>(
  key: string,
  reducer: (s: S, a: A) => S,
  init: () => S,
  isValid: (raw: unknown) => raw is S,
): [S, Dispatch<A>, () => void] {
  const [box, send] = useReducer(
    (b: Box<S>, action: A | typeof RESET): Box<S> => {
      if (action === RESET) return { value: init(), persist: false }
      const value = reducer(b.value, action)
      return value === b.value ? b : { value, persist: true }
    },
    undefined,
    (): Box<S> => ({ value: read(key, isValid) ?? init(), persist: true }),
  )

  // A layout effect, so that a flushSync from pagehide reaches storage in time.
  useLayoutEffect(() => {
    if (!box.persist) return
    try {
      window.sessionStorage.setItem(key, JSON.stringify(box.value))
    } catch {
      // private mode or full storage: the state stays in memory
    }
  }, [key, box])

  const reset = useCallback(() => {
    try {
      window.sessionStorage.removeItem(key)
    } catch {
      // nothing to clear
    }
    send(RESET)
  }, [key])

  return [box.value, send as Dispatch<A>, reset]
}
