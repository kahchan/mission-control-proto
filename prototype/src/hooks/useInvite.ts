import { useEffect, useRef, useState } from 'react'
import { subscribe } from '../lib/store.ts'

/** The invitation behind a link. It follows changes that the host makes while the page is open. */
export function useInvite<T>(read: () => T): T {
  const [invite, setInvite] = useState(read)
  const latest = useRef(read)
  useEffect(() => {
    latest.current = read
  })
  useEffect(() => subscribe(() => setInvite(latest.current())), [])
  return invite
}
