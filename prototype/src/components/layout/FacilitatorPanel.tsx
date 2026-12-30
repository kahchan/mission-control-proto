import { useCallback, useRef } from 'react'
import { Button } from '@/components/ui/button'

type FacilitatorPanelProps = {
  steps: { id: string; label: string }[]
  onJump: (id: string) => void
  onRestart?: () => void
  onClose: () => void
}

export function FacilitatorPanel({ steps, onJump, onRestart, onClose }: FacilitatorPanelProps) {
  return (
    <section
      aria-label="Test controls"
      className="fixed inset-x-0 bottom-0 z-40 flex max-h-dvh flex-col gap-4 overflow-auto border-t bg-background p-4 shadow-float lg:right-4 lg:bottom-4 lg:left-auto lg:w-80 lg:rounded-xl lg:border"
    >
      <div className="flex flex-wrap gap-2">
        {steps.map((step) => (
          <Button key={step.id} size="sm" variant="outline" onClick={() => onJump(step.id)}>
            {step.label}
          </Button>
        ))}
      </div>
      <div className="flex gap-2">
        {onRestart && (
          <Button size="sm" variant="outline" onClick={onRestart}>
            Restart
          </Button>
        )}
        <Button size="sm" variant="link" onClick={onClose}>
          Close
        </Button>
      </div>
    </section>
  )
}

/** Five quick taps open the panel, so that a tester does not find it by accident. */
export function useSecretTaps(onOpen: () => void) {
  const taps = useRef<number[]>([])
  return useCallback(() => {
    const now = Date.now()
    taps.current = [...taps.current.filter((t) => now - t < 2000), now]
    if (taps.current.length >= 5) {
      taps.current = []
      onOpen()
    }
  }, [onOpen])
}
