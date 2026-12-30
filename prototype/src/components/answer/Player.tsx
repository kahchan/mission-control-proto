import { Pause, Play } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Slider } from '@/components/ui/slider'
import { useTake } from '@/hooks/useTake'
import { formatClock } from '@/lib/clock'

type PlayerProps = { takeKey: string; ms: number; label?: string }

export function Player({ takeKey, ms, label = 'your answer' }: PlayerProps) {
  const take = useTake(takeKey, ms)
  const audio = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [atMs, setAtMs] = useState(0)

  useEffect(() => {
    if (!playing) return
    let frame = requestAnimationFrame(function follow() {
      if (audio.current) setAtMs(audio.current.currentTime * 1000)
      frame = requestAnimationFrame(follow)
    })
    return () => cancelAnimationFrame(frame)
  }, [playing])

  if (!take) {
    return (
      <p className="flex min-h-14 items-center">
        This recording is no longer on this page.
      </p>
    )
  }

  // The length comes from the recorder: MP4 recordings can report none.
  const seek = (ms: number) => {
    setAtMs(ms)
    if (audio.current) audio.current.currentTime = ms / 1000
  }

  const toggle = () => {
    if (!audio.current) return
    if (playing) audio.current.pause()
    else void audio.current.play().catch(() => setPlaying(false))
  }

  return (
    <div className="flex h-14 w-full items-center gap-2">
      <audio
        ref={audio}
        src={take.url}
        preload="auto"
        onPlay={(event) => {
          for (const other of document.querySelectorAll('audio')) {
            if (other !== event.currentTarget) other.pause()
          }
          setPlaying(true)
        }}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          setPlaying(false)
          seek(0)
        }}
      />
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? 'Pause' : `Play ${label}`}
        className="flex size-11 shrink-0 items-center justify-center rounded-full border border-input transition-[background-color,scale] duration-100 hover:bg-accent active:scale-[0.97]"
      >
        {playing ? (
          <Pause className="size-4 fill-current" />
        ) : (
          <Play className="size-4 translate-x-px fill-current" />
        )}
      </button>
      <Slider
        label={`Position in ${label}`}
        min={0}
        max={take.ms}
        step={1000}
        largeStep={5000}
        valueText={formatClock}
        value={Math.min(atMs, take.ms)}
        onValueChange={seek}
      />
      <span className="shrink-0 text-sm tabular-nums">
        {formatClock(playing || atMs > 0 ? atMs : take.ms)}
      </span>
    </div>
  )
}
