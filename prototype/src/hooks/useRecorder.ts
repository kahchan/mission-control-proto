import { useCallback, useEffect, useRef, useState } from 'react'
import { MAX_MS, MIN_MS, nextState } from '../lib/recorderMachine.ts'
import type { RecorderEvent, RecorderState } from '../lib/recorderMachine.ts'
import { getTake, saveTake, takesEpoch } from '../lib/takes.ts'

// One attempt at a recording. It keeps its own key and callback, so that it can
// still save correctly after the screen has moved on.
type Session = {
  key: string
  epoch: number
  onSaved: (ms: number) => void
  chunks: Blob[]
  cancelled: boolean
  done: boolean
  startedAt?: number
  stoppedMs?: number
  stream?: MediaStream
  recorder?: MediaRecorder
  audio?: AudioContext
  analyser?: AnalyserNode
  samples?: Uint8Array<ArrayBuffer>
  tick?: number
  limit?: number
  fallback?: number
  unlisten: (() => void)[]
}

type View = { key: string; state: RecorderState; elapsedMs: number; interrupted: boolean }

const TYPES = ['audio/webm;codecs=opus', 'audio/mp4']
const STOP_TIMEOUT_MS = 3_000

function initialView(key: string): View {
  const take = getTake(key)
  return { key, state: take ? 'recorded' : 'idle', elapsedMs: take?.ms ?? 0, interrupted: false }
}

function isSupported(): boolean {
  return typeof MediaRecorder !== 'undefined' && typeof navigator.mediaDevices?.getUserMedia === 'function'
}

function pickType(): string | undefined {
  const audio = document.createElement('audio')
  return TYPES.find((t) => MediaRecorder.isTypeSupported(t) && audio.canPlayType(t) !== '')
}

// The level meter is decoration: nothing here may stop a recording.
function openMeter(s: Session) {
  try {
    s.audio = new AudioContext()
    // iOS starts a context suspended unless it is resumed inside the tap.
    s.audio.resume().catch(() => {})
  } catch {
    s.audio = undefined
  }
}

function connectMeter(s: Session, stream: MediaStream) {
  if (!s.audio) return
  try {
    const analyser = s.audio.createAnalyser()
    analyser.fftSize = 512
    s.audio.createMediaStreamSource(stream).connect(analyser)
    s.analyser = analyser
    s.samples = new Uint8Array(analyser.fftSize)
  } catch {
    closeMeter(s)
  }
}

function closeMeter(s: Session) {
  try {
    s.audio?.close().catch(() => {})
  } catch {
    // already closed
  }
  s.audio = undefined
  s.analyser = undefined
}

function release(s: Session) {
  window.clearInterval(s.tick)
  window.clearTimeout(s.limit)
  window.clearTimeout(s.fallback)
  s.unlisten.splice(0).forEach((off) => off())
  s.stream?.getTracks().forEach((track) => track.stop())
  closeMeter(s)
}

function discard(s: Session) {
  s.cancelled = true
  s.done = true
  if (s.recorder && s.recorder.state !== 'inactive') s.recorder.stop()
  release(s)
}

export function useRecorder(takeKey: string, onSaved: (ms: number) => void) {
  const [view, setView] = useState(() => initialView(takeKey))
  if (view.key !== takeKey) setView(initialView(takeKey))

  const sessionRef = useRef<Session | null>(null)

  const update = useCallback((s: Session, event: RecorderEvent | null, patch?: Partial<View>) => {
    if (sessionRef.current !== s) return
    setView((v) => {
      if (v.key !== s.key) return v
      return { ...v, ...patch, state: event ? nextState(v.state, event) : v.state }
    })
  }, [])

  const complete = useCallback(
    (s: Session) => {
      if (s.done) return
      s.done = true
      const ms = s.stoppedMs ?? (s.startedAt === undefined ? 0 : performance.now() - s.startedAt)
      release(s)
      if (s.startedAt === undefined) {
        update(s, { type: 'error' })
        return
      }
      const type = s.recorder?.mimeType || s.chunks[0]?.type
      const blob = new Blob(s.chunks, { type })
      // Restart, decline or withdraw cleared the takes: write nothing into the fresh state.
      if (s.epoch !== takesEpoch()) {
        if (sessionRef.current === s) setView((v) => (v.key === s.key ? initialView(s.key) : v))
        return
      }
      // The recorder can stop by itself, without finish() having run.
      update(s, { type: 'stop' })
      if (blob.size > 0 && ms >= MIN_MS) {
        saveTake(s.key, blob, ms)
        s.onSaved(ms)
      }
      update(s, { type: 'data', bytes: blob.size, ms }, { elapsedMs: ms })
    },
    [update],
  )

  const finish = useCallback(
    (s: Session, interrupted = false) => {
      if (s.done || s.stoppedMs !== undefined || !s.recorder) return
      s.stoppedMs = s.startedAt === undefined ? 0 : performance.now() - s.startedAt
      window.clearInterval(s.tick)
      window.clearTimeout(s.limit)
      update(s, { type: 'stop' }, { elapsedMs: s.stoppedMs, ...(interrupted && { interrupted }) })
      if (s.recorder.state !== 'inactive') s.recorder.stop()
      // The 'stop' event does the save. Do not hang if it never arrives.
      s.fallback = window.setTimeout(() => complete(s), STOP_TIMEOUT_MS)
    },
    [update, complete],
  )

  const begin = useCallback(
    (s: Session, stream: MediaStream) => {
      s.stream = stream
      try {
        const mimeType = pickType()
        const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined)
        s.recorder = recorder
        recorder.ondataavailable = (e) => {
          if (e.data.size > 0) s.chunks.push(e.data)
        }
        recorder.onstart = () => {
          if (s.done || s.stoppedMs !== undefined) return
          s.startedAt = performance.now()
          update(s, { type: 'allowed' })
          s.tick = window.setInterval(
            () => update(s, null, { elapsedMs: performance.now() - s.startedAt! }),
            250,
          )
          s.limit = window.setTimeout(() => finish(s), MAX_MS)
        }
        recorder.onstop = () => complete(s)
        recorder.onerror = () => finish(s, true)

        const interrupt = () => finish(s, true)
        for (const track of stream.getAudioTracks()) {
          for (const name of ['ended', 'mute']) {
            track.addEventListener(name, interrupt)
            s.unlisten.push(() => track.removeEventListener(name, interrupt))
          }
        }
        const onHidden = () => {
          if (document.hidden) interrupt()
        }
        document.addEventListener('visibilitychange', onHidden)
        s.unlisten.push(() => document.removeEventListener('visibilitychange', onHidden))

        connectMeter(s, stream)
        // No timeslice: iOS writes a broken MP4 when the data comes in pieces.
        recorder.start()
      } catch {
        s.done = true
        release(s)
        update(s, { type: 'error' })
      }
    },
    [update, complete, finish],
  )

  const start = useCallback(() => {
    const current = sessionRef.current
    if (current && !current.done) return
    const s: Session = {
      key: takeKey,
      epoch: takesEpoch(),
      onSaved,
      chunks: [],
      cancelled: false,
      done: false,
      unlisten: [],
    }
    sessionRef.current = s
    const supported = isSupported()
    update(s, { type: 'tap', supported }, { elapsedMs: 0, interrupted: false })
    if (!supported) {
      s.done = true
      return
    }
    openMeter(s)
    const refused = (error: unknown) => {
      if (s.cancelled) return
      s.done = true
      release(s)
      update(s, { type: 'micError', name: error instanceof Error || error instanceof DOMException ? error.name : '' })
    }
    navigator.mediaDevices.getUserMedia({ audio: true }).then((stream) => {
      if (s.cancelled) {
        stream.getTracks().forEach((track) => track.stop())
        return
      }
      // Allowed after the person left the app: do not record unseen.
      if (document.hidden) {
        s.stream = stream
        discard(s)
        update(s, { type: 'cancel' })
        return
      }
      begin(s, stream)
    }, refused)
  }, [takeKey, onSaved, update, begin])

  const stop = useCallback(() => {
    if (sessionRef.current) finish(sessionRef.current)
  }, [finish])

  const cancel = useCallback(() => {
    const s = sessionRef.current
    if (s && !s.done) {
      if (s.stoppedMs !== undefined) return // saving
      discard(s)
    }
    sessionRef.current = null
    setView((v) => ({ ...v, state: nextState(v.state, { type: 'cancel' }), elapsedMs: 0, interrupted: false }))
  }, [])

  // Leaving: keep what was recorded, and drop a request that is still open.
  useEffect(
    () => () => {
      const s = sessionRef.current
      if (!s) return
      if (s.startedAt !== undefined) finish(s)
      else if (!s.done) {
        discard(s)
        setView((v) => ({ ...v, state: nextState(v.state, { type: 'cancel' }) }))
      }
      sessionRef.current = null
    },
    [takeKey, finish],
  )

  const getLevel = useCallback(() => {
    const s = sessionRef.current
    if (!s?.analyser || !s.samples || s.startedAt === undefined || s.stoppedMs !== undefined) return 0
    s.analyser.getByteTimeDomainData(s.samples)
    let sum = 0
    for (const sample of s.samples) sum += ((sample - 128) / 128) ** 2
    // Speech sits near 0.25 RMS, so scale it up to fill the meter.
    return Math.min(1, Math.sqrt(sum / s.samples.length) * 4)
  }, [])

  const { state, elapsedMs, interrupted } = view
  return { state, elapsedMs, interrupted, start, stop, cancel, getLevel }
}
