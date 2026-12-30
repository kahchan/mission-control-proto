import { cn } from 'cn'
import { Check } from 'lucide-react'
import type { ReactNode } from 'react'
import { Wordmark } from '@/components/brand/Wordmark'
import { ShowArt } from '@/components/layout/ShowArt'
import { SideNav } from '@/components/layout/SideNav'
import { Button } from '@/components/ui/button'
import { useShow } from '@/lib/show'

export type NavStep = {
  label: string
  current: boolean
  done: boolean
  onSelect?: () => void
}

type FlowShellProps = {
  navTitle: string
  steps: NavStep[]
  counter?: string
  onBack?: () => void
  onSecretTap: () => void
  children: ReactNode
  actions?: ReactNode
}

/** How a screen puts its content and actions in the frame of its page. */
export type Shell = (
  content: ReactNode,
  actions?: ReactNode,
  /** Replaces the step's own Back, for a part of a step that Back closes. */
  onBack?: () => void,
) => ReactNode

export function FlowShell({
  navTitle,
  steps,
  counter,
  onBack,
  onSecretTap,
  children,
  actions,
}: FlowShellProps) {
  const show = useShow()
  const poweredBy = (
    <span className="flex items-center gap-2 text-sm text-muted-foreground" onClick={onSecretTap}>
      Powered by <Wordmark className="h-6 text-foreground" />
    </span>
  )

  return (
    <div className="flex min-h-dvh flex-col lg:flex-row">
      <header className="sticky top-0 z-10 bg-background lg:hidden">
        <div className="flex h-14 items-center gap-2 border-b pl-4">
          <span onClick={onSecretTap}>
            <ShowArt />
          </span>
          <span className="min-w-0 grow truncate text-sm font-medium">{show.name}</span>
          {counter && <span className="text-sm text-muted-foreground tabular-nums">{counter}</span>}
          {onBack ? (
            <Button variant="link" className="text-sm" onClick={onBack}>
              Back
            </Button>
          ) : (
            <span className="w-2" />
          )}
        </div>
      </header>

      <SideNav label="Your steps" className="sticky top-0 hidden h-dvh lg:flex">
        <div className="flex grow flex-col gap-2">
          <span className="px-2 text-sm text-muted-foreground">{navTitle}</span>
          <ol className="flex flex-col">
            {steps.map((step) => (
              <li key={step.label}>
                <button
                  type="button"
                  disabled={!step.onSelect}
                  aria-current={step.current ? 'step' : undefined}
                  onClick={step.onSelect}
                  className="flex h-11 w-full items-center gap-2 rounded-sm px-2 text-left text-sm not-disabled:hover:bg-sidebar-accent disabled:text-muted-foreground aria-[current]:bg-sidebar-accent aria-[current]:font-medium aria-[current]:text-foreground"
                >
                  <span className="grow">{step.label}</span>
                  {step.done && <Check aria-label="Done" className="size-4" />}
                </button>
              </li>
            ))}
          </ol>
        </div>
        <div className="px-2">{poweredBy}</div>
      </SideNav>

      <main className="flex min-w-0 grow flex-col">
        <div className="mx-auto flex w-full max-w-140 grow flex-col lg:max-w-164 lg:grow-0 lg:gap-8 lg:px-12 lg:py-16">
          <div className="flex grow flex-col gap-6 px-4 pt-6 pb-6 lg:grow-0 lg:gap-8 lg:p-0">
            {children}
          </div>
          {actions ? (
            <div className="sticky bottom-0 flex flex-col gap-2 bg-background px-4 pt-4 pb-safe lg:static lg:flex-row lg:items-center lg:p-0">
              {actions}
            </div>
          ) : (
            <div className="flex justify-center px-4 pb-safe lg:hidden">{poweredBy}</div>
          )}
        </div>
      </main>
    </div>
  )
}

export function StepTitle({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <h1
      tabIndex={-1}
      className={cn('text-2xl font-semibold text-balance outline-none lg:text-3xl', className)}
    >
      {children}
    </h1>
  )
}
