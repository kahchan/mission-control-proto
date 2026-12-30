import { useState } from 'react'
import { useSendSeen } from './useSendSeen.ts'
import { isNew, isNews } from '../lib/model.ts'
import type { FriendStatus, Workspace } from '../lib/model.ts'

type Link = { token: string; status: FriendStatus; at: number }

/**
 * Marks an open item as seen. It returns true while the item was new when the host came to it, so
 * the "New" mark stays until the host leaves.
 */
export function useMarkSeen(ws: Workspace, link: Link | undefined): boolean {
  const token = link?.token
  const before = () => ({ token, seen: ws.seen[token ?? ''] ?? 0 })
  const [opened, setOpened] = useState(before)
  if (opened.token !== token) setOpened(before())

  useSendSeen(token, link && isNew(ws, link) ? link.at : null)

  return !!link && isNews(link.status) && link.at > opened.seen
}
