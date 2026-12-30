import type { ReactNode } from 'react'
import { HostFace, ShowArt } from '@/components/layout/ShowArt'
import { useShow } from '@/lib/show'

type MessageScreenProps = {
  children: ReactNode
  linkTitle: string
  onOpenLink: () => void
  onFaceTap: () => void
}

export function MessageScreen({ children, linkTitle, onOpenLink, onFaceTap }: MessageScreenProps) {
  const show = useShow()
  return (
    <main className="flex min-h-dvh flex-col bg-message font-system">
      <header className="flex flex-col items-center gap-1 bg-background py-4">
        <span onClick={onFaceTap}>
          <HostFace />
        </span>
        <span className="text-sm font-medium">{show.host}</span>
      </header>
      <div className="mx-auto flex w-full max-w-140 flex-col gap-4 px-4 py-6">
        <span className="self-center text-sm text-muted-foreground">Today 09:14</span>
        <div className="flex max-w-80 flex-col gap-2 self-start rounded-[18px] rounded-bl-[4px] bg-background p-4 lg:max-w-105">
          {children}
        </div>
        <button
          type="button"
          onClick={onOpenLink}
          className="flex w-full max-w-80 items-center gap-2 self-start rounded-[18px] bg-background p-4 text-left transition-[scale] duration-100 active:scale-[0.97] lg:max-w-105"
        >
          <ShowArt className="size-12 text-base" />
          <span className="flex min-w-0 flex-col">
            <span className="font-medium text-signal underline underline-offset-4">
              {linkTitle}
            </span>
            <span className="text-sm text-muted-foreground">{show.name}</span>
          </span>
        </button>
      </div>
    </main>
  )
}
