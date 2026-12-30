import { cn } from 'cn'
import type { ReactNode } from 'react'
import { ShowArt } from '@/components/layout/ShowArt'
import { useShow } from '@/lib/show'

/** The left nav that all the pages share. It starts with the show. */
export function SideNav({
  label,
  className,
  children,
}: {
  label: string
  className?: string
  children: ReactNode
}) {
  const show = useShow()
  return (
    <nav
      aria-label={label}
      className={cn('w-60 shrink-0 flex-col gap-6 border-r bg-sidebar p-4', className)}
    >
      <div className="flex h-11 items-center gap-2 px-2">
        <ShowArt />
        <span className="truncate text-sm font-medium">{show.name}</span>
      </div>
      {children}
    </nav>
  )
}
