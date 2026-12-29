import { cn } from 'cn'
import { SHOW } from '@/lib/content'

export function ShowArt({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex size-8 shrink-0 items-center justify-center rounded-md bg-primary text-xs font-semibold text-primary-foreground',
        className,
      )}
    >
      {SHOW.initials}
    </span>
  )
}

export function HostFace() {
  return (
    <span
      aria-hidden="true"
      className="flex size-12 shrink-0 items-center justify-center rounded-full bg-accent text-base font-medium"
    >
      {SHOW.hostInitials}
    </span>
  )
}
