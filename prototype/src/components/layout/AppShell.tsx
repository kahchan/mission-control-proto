import { type ReactNode, useRef, useState } from 'react'
import { Wordmark } from '@/components/brand/Wordmark'
import { ShowArt } from '@/components/layout/ShowArt'
import { SideNav } from '@/components/layout/SideNav'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { useShow } from '@/lib/show'

/** The host's frame: a nav at the left on a laptop, and in a sheet below that. */
export function AppShell({
  nav,
  onSecretTap,
  children,
}: {
  nav: ReactNode
  onSecretTap: () => void
  children: ReactNode
}) {
  const show = useShow()
  const [open, setOpen] = useState(false)
  const followed = useRef(false)

  const content = (
    <>
      <div className="flex min-h-0 grow flex-col overflow-y-auto">{nav}</div>
      <span className="px-2" onClick={onSecretTap}>
        <Wordmark />
      </span>
    </>
  )

  return (
    <div className="flex min-h-dvh flex-col lg:flex-row print:block print:min-h-0">
      <header className="sticky top-0 z-10 flex h-14 items-center gap-2 border-b bg-background px-4 lg:hidden print:hidden">
        <ShowArt />
        <span className="min-w-0 grow truncate text-sm font-medium">{show.name}</span>
        <Sheet
          open={open}
          onOpenChange={(next) => {
            followed.current = false
            setOpen(next)
          }}
        >
          <SheetTrigger render={<Button variant="outline" size="sm" />}>Menu</SheetTrigger>
          {/* After a link, the focus goes to the new page's title, not back to the button. */}
          <SheetContent title="Menu" finalFocus={() => (followed.current ? false : true)}>
            <div
              className="flex min-h-0 grow"
              onClick={(event) => {
                if (!(event.target as Element).closest('a')) return
                followed.current = true
                setOpen(false)
              }}
            >
              <SideNav label="Episodes" className="flex w-full">
                {content}
              </SideNav>
            </div>
          </SheetContent>
        </Sheet>
      </header>

      <SideNav label="Episodes" className="sticky top-0 hidden h-dvh lg:flex print:hidden">
        {content}
      </SideNav>

      <main className="min-w-0 grow">
        <div className="mx-auto w-full max-w-260 px-4 py-6 lg:px-8 lg:py-8 print:max-w-none print:p-0">
          {children}
        </div>
      </main>
    </div>
  )
}
