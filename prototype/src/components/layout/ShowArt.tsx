import { cn } from 'cn'
import { useShow } from '@/lib/show'

export function ShowArt({ className }: { className?: string }) {
  const { initials, art } = useShow()
  if (art) {
    return <img src={art} alt="" className={cn('size-8 shrink-0 rounded-md', className)} />
  }
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex size-8 shrink-0 items-center justify-center rounded-md bg-primary text-xs font-semibold text-primary-foreground',
        className,
      )}
    >
      {initials}
    </span>
  )
}

export function HostFace() {
  const { hostInitials } = useShow()
  return (
    <span
      aria-hidden="true"
      className="flex size-12 shrink-0 items-center justify-center rounded-full bg-accent text-base font-medium"
    >
      {hostInitials}
    </span>
  )
}

export function HostByline() {
  const { host } = useShow()
  return (
    <div className="flex items-center gap-2">
      <HostFace />
      <div className="flex flex-col">
        <span className="font-medium">{host}</span>
        <span className="text-sm text-muted-foreground">Host</span>
      </div>
    </div>
  )
}
