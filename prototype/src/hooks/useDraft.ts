import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'

export function useDraft(value: string, commit: (v: string) => void) {
  const [local, setLocal] = useState({ value, draft: value })
  if (local.value !== value) setLocal({ value, draft: value })

  const ref = useRef({ value, draft: value, commit })
  useLayoutEffect(() => {
    ref.current = { value: local.value, draft: local.draft, commit }
  }, [local, commit])

  const setDraft = useCallback((draft: string) => {
    ref.current.draft = draft
    setLocal((l) => ({ ...l, draft }))
  }, [])

  const flush = useCallback(() => {
    const { value, draft, commit } = ref.current
    if (draft === value) return
    ref.current.value = draft
    commit(draft)
  }, [])

  useEffect(() => {
    // The page can unload before React renders again, so render at once.
    const save = () => flushSync(flush)
    const onHidden = () => {
      if (document.hidden) save()
    }
    window.addEventListener('pagehide', save)
    document.addEventListener('visibilitychange', onHidden)
    // A Back gesture does not blur the field. Capture runs before the step changes.
    window.addEventListener('popstate', save, true)
    return () => {
      window.removeEventListener('pagehide', save)
      document.removeEventListener('visibilitychange', onHidden)
      window.removeEventListener('popstate', save, true)
    }
  }, [flush])

  return { draft: local.draft, setDraft, flush }
}
