import { useCallback, useEffect, useLayoutEffect, useRef } from 'react'
import { ignoreDoubleTap } from '../lib/doubleTap.ts'

type Entry<S> = { step: S; depth: number }

function depthNow(): number {
  return (window.history.state as { depth?: number } | null)?.depth ?? 0
}

export function useStepHistory<S extends string>(step: S, setStep: (s: S) => void, resolve?: (s: S) => S) {
  const latest = useRef({ step, setStep, resolve })
  useLayoutEffect(() => {
    latest.current = { step, setStep, resolve }
  })

  useEffect(() => {
    window.history.scrollRestoration = 'manual'
    window.history.replaceState({ step: latest.current.step, depth: depthNow() }, '')
    const onPop = (event: PopStateEvent) => {
      const entry = event.state as Entry<S> | null
      if (!entry?.step) return
      const { setStep, resolve } = latest.current
      const next = resolve ? resolve(entry.step) : entry.step
      if (next !== entry.step) window.history.replaceState({ step: next, depth: entry.depth }, '')
      setStep(next)
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  // Compared with the last step, not a first-run flag, so StrictMode's second run does nothing.
  const shown = useRef(step)
  useEffect(() => {
    window.scrollTo(0, 0)
    if (shown.current === step) return
    shown.current = step
    const typing = document.activeElement?.matches('main :is(input, textarea, select, [contenteditable])')
    if (!typing) document.querySelector('h1')?.focus({ preventScroll: true })
  }, [step])

  useEffect(() => ignoreDoubleTap(), [step])

  const go = useCallback((next: S, opts?: { replace?: boolean }) => {
    const depth = depthNow()
    // A double tap must not leave two entries for one screen.
    const same = (window.history.state as Entry<S> | null)?.step === next
    if (opts?.replace || same) window.history.replaceState({ step: next, depth }, '')
    else window.history.pushState({ step: next, depth: depth + 1 }, '')
    latest.current.setStep(next)
  }, [])

  const back = useCallback(
    (fallback: S) => {
      if (depthNow() > 0) window.history.back()
      else go(fallback, { replace: true })
    },
    [go],
  )

  return { go, back }
}
