import { Poster } from '@/components/brand/Poster'
import { Wordmark } from '@/components/brand/Wordmark'

/** For a person who comes without a link. */
export default function IndexPage() {
  return (
    <main className="flex min-h-dvh flex-col items-center bg-foreground text-paper">
      <div className="flex w-full max-w-134 grow flex-col justify-between gap-8 pb-8">
        <Poster art="speak" />
        <div className="flex items-center justify-between gap-4 px-8">
          <Wordmark />
          <p className="text-sm">Please use the link you were given.</p>
        </div>
      </div>
    </main>
  )
}
