export type Take = { url: string; ms: number }

const takes = new Map<string, Take>()
let epoch = 0

// Changes on each clear, so that a recording started before it is not saved after it.
export function takesEpoch(): number {
  return epoch
}

export function saveTake(key: string, blob: Blob, ms: number): void {
  const take = { url: URL.createObjectURL(blob), ms }
  dropTake(key)
  takes.set(key, take)
}

export function getTake(key: string): Take | null {
  return takes.get(key) ?? null
}

function dropTake(key: string): void {
  const take = takes.get(key)
  if (!take) return
  URL.revokeObjectURL(take.url)
  takes.delete(key)
}

export function clearTakes(): void {
  epoch++
  for (const key of [...takes.keys()]) dropTake(key)
}
