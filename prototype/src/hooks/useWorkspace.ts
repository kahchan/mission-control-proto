import { useSyncExternalStore } from 'react'
import { hostStore, subscribe } from '../lib/store.ts'

export function useWorkspace() {
  return useSyncExternalStore(subscribe, hostStore.get)
}
