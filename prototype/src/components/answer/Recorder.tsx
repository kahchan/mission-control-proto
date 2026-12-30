import { useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import type { useRecorder } from '@/hooks/useRecorder'
import { formatClock } from '@/lib/clock'
import { MAX_MS } from '@/lib/recorderMachine'

const WARN_MS = 15_000

type RecorderProps = {
  recorder: ReturnType<typeof useRecorder>
  problem?: string
  onType: () => void
  onSkip?: () => void
}

export function Recorder({ recorder, problem, onType, onSkip }: RecorderProps) {
  const { state, elapsedMs, start, stop } = recorder
  const recording = state === 'recording'
  const left = Math.ceil((MAX_MS - elapsedMs) / 1000)

  const nearLimit = recording && left * 1000 <= WARN_MS
  const label =
    { asking: 'Allow the microphone', recording: 'Tap to stop', saving: 'Saving' }[
      state as string
    ] ?? (problem ? `${problem} Tap to try again.` : 'Tap to talk')

  return (
    <div className="flex flex-col items-center gap-4 lg:items-start">
      <div className="flex flex-col items-center gap-2 lg:items-start">
        <div className="relative isolate">
          {recording && <LevelRing getLevel={recorder.getLevel} />}
          <button
            type="button"
            onClick={recording ? stop : start}
            disabled={state === 'asking' || state === 'saving'}
            aria-label={recording ? 'Stop recording' : 'Start recording'}
            className="flex size-22 items-center justify-center rounded-full bg-primary transition-[scale] duration-100 active:scale-[0.97]"
          >
            <span className="flex size-13 items-center justify-center rounded-full bg-background">
              <span
                data-recording={recording}
                className="size-7 rounded-[0.875rem] bg-record transition-[border-radius,scale,opacity] duration-200 ease-out-strong in-disabled:opacity-40 data-[recording=true]:scale-90 data-[recording=true]:rounded-sm"
              />
            </span>
          </button>
        </div>
        <span aria-hidden="true" className="font-medium tabular-nums">
          {nearLimit ? `${left} seconds left` : label}
        </span>
        {/* The countdown is spoken once. Each second would talk over the recording. */}
        <span role="status" className="sr-only">
          {nearLimit ? `${WARN_MS / 1000} seconds left` : label}
        </span>
      </div>
      <div className="flex h-11 items-center gap-6">
        {recording || state === 'saving' ? (
          <span className="text-3xl font-medium tabular-nums">{formatClock(elapsedMs)}</span>
        ) : (
          <>
            <Button variant="link" size="flush" onClick={onType}>
              Type instead
            </Button>
            {onSkip && (
              <Button variant="link" size="flush" onClick={onSkip}>
                Skip
              </Button>
            )}
          </>
        )}
      </div>
    </div>
  )
}

function LevelRing({ getLevel }: { getLevel: () => number }) {
  const ring = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    let shown = 0
    let frame = requestAnimationFrame(function draw() {
      shown += (getLevel() - shown) * 0.25
      if (ring.current) {
        if (still) ring.current.style.opacity = String(0.15 + shown * 0.5)
        else ring.current.style.scale = String(1 + shown * 0.18)
      }
      frame = requestAnimationFrame(draw)
    })
    return () => cancelAnimationFrame(frame)
  }, [getLevel])

  return (
    <span
      ref={ring}
      aria-hidden="true"
      className="absolute inset-0 -z-10 rounded-full bg-record/30"
    />
  )
}
